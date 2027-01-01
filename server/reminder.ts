// Morning reminders. The browser sends its push subscription, a schedule and a stripped-down copy of
// the plan (coordinates on the ~1 km grid, times and how you get around; no place names).
// A cron Worker calls /api/reminder/tick every few minutes and whoever is due gets that day's advice.

import { mergePoint, MergedHour } from "../src/lib/aggregate";
import { exposuresFor } from "../src/lib/exposure";
import { COPY, notificationCopy } from "../src/lib/i18n";
import type { Feel, Lang, Mode, Stop, Unit } from "../src/lib/plan";
import { localAdjust, recommend } from "../src/lib/recommend";
import { namer, Style, STYLES } from "../src/lib/styles";
import { Env } from "./env";
import { loadPoints } from "./forecast";
import { round } from "./http";
import { PushSubscriptionJSON, sendPush, VapidKeys } from "./webpush";

interface PlanStop {
  lat: number;
  lon: number;
  from: string;
  to: string;
}

export interface ReminderPlan {
  week: PlanStop[][];
  dated: Record<string, PlanStop[]>;
  modes: Mode[];
  feel: Feel;
  lang: Lang;
  unit: Unit;
  style: Style;
  sourcesOff: string[];
  localClimate: boolean;
  /** Learned from "too cold / too warm" answers in the app, in degrees */
  tune?: number;
}

export interface Schedule {
  /** Weekdays that get a reminder, Sunday = 0 */
  days: number[];
  /** "HH:MM" local time */
  at: string;
  /** A later time for weekend days, or null for the same time every day */
  weekendAt: string | null;
  weekend: number[];
}

interface Row {
  id: string;
  sub: string;
  plan: string;
  schedule: string;
  tz: string;
  last_sent: string | null;
}

const MODES: Mode[] = ["walk", "transit", "bike", "motorbike", "car"];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const isDay = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 6;
const coord = (v: unknown, limit: number) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= limit;

const cleanStops = (raw: unknown): PlanStop[] | null => {
  // Calendar events can split a stop in two, so a day holds a few more than the six you can add
  if (!Array.isArray(raw) || raw.length > 12) return null;
  const out: PlanStop[] = [];
  for (const s of raw) {
    const { lat, lon, from, to } = (s ?? {}) as Record<string, unknown>;
    if (!coord(lat, 90) || !coord(lon, 180) || typeof from !== "string" || typeof to !== "string") return null;
    if (!HHMM.test(from) || !HHMM.test(to)) return null;
    out.push({
      lat: round(lat as number, 2),
      lon: round(lon as number, 2),
      from,
      to,
    });
  }
  return out;
};

/** Older apps sent a single way of getting around */
const modesOf = (p: Record<string, unknown>): Mode[] => {
  const list = (Array.isArray(p.modes) ? p.modes : [p.mode]).filter((m): m is Mode => MODES.includes(m as Mode));
  return list.length ? [...new Set(list)] : ["walk"];
};

export const cleanPlan = (raw: unknown): ReminderPlan | null => {
  const p = (raw ?? {}) as Record<string, unknown>;
  if (!Array.isArray(p.week) || p.week.length !== 7) return null;
  const week = p.week.map(cleanStops);
  if (week.some((w) => w === null)) return null;
  const dated: Record<string, PlanStop[]> = {};
  for (const [k, v] of Object.entries((p.dated ?? {}) as Record<string, unknown>).slice(0, 14)) {
    const stops = cleanStops(v);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !stops) return null;
    dated[k] = stops;
  }
  return {
    week: week as PlanStop[][],
    dated,
    modes: modesOf(p),
    feel: p.feel === "cold" || p.feel === "warm" ? p.feel : "normal",
    lang: p.lang === "he" ? "he" : "en",
    unit: p.unit === "f" ? "f" : "c",
    style: STYLES.includes(p.style as Style) ? (p.style as Style) : "casual",
    sourcesOff: Array.isArray(p.sourcesOff) ? p.sourcesOff.filter((x): x is string => typeof x === "string").slice(0, 10) : [],
    localClimate: p.localClimate !== false,
    tune: typeof p.tune === "number" && Number.isFinite(p.tune) ? Math.max(-3, Math.min(3, p.tune)) : 0,
  };
};

const cleanSchedule = (raw: unknown): Schedule | null => {
  const s = (raw ?? {}) as Record<string, unknown>;
  if (!Array.isArray(s.days) || !s.days.every(isDay) || typeof s.at !== "string" || !HHMM.test(s.at)) return null;
  const weekendAt = typeof s.weekendAt === "string" && HHMM.test(s.weekendAt) ? s.weekendAt : null;
  const weekend = Array.isArray(s.weekend) ? s.weekend.filter(isDay) : [];
  return { days: [...new Set(s.days as number[])], at: s.at, weekendAt, weekend };
};

const cleanSub = (raw: unknown): PushSubscriptionJSON | null => {
  const s = (raw ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  if (typeof s.endpoint !== "string" || !s.endpoint.startsWith("https://") || s.endpoint.length > 1000) return null;
  if (typeof s.keys?.p256dh !== "string" || typeof s.keys?.auth !== "string") return null;
  return { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
};

const validZone = (tz: unknown): tz is string => {
  if (typeof tz !== "string" || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

const idFor = async (endpoint: string) => {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint)));
  return [...hash].map((b) => b.toString(16).padStart(2, "0")).join("");
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The user's local date, minutes past midnight and weekday at a moment */
export const localNow = (t: number, tz: string) => {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(new Date(t * 1000)).map((x) => [x.type, x.value]));
  const minutes = Number(p.hour) * 60 + Number(p.minute);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    minutes,
    weekday: WEEKDAYS.indexOf(p.weekday),
    // Close enough for the day's hours; a DST switch moves it by an hour on two nights a year
    midnight: Math.floor(t / 60) * 60 - minutes * 60,
  };
};

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** The day's advice as a notification, or null when there's no plan for today */
export const adviceFor = async (plan: ReminderPlan, tz: string, env: Env, t = Date.now() / 1000) => {
  const now = localNow(t, tz);
  const today = plan.dated[now.date] ?? plan.week[now.weekday] ?? [];
  if (!today.length) return null;

  const key = (s: { lat: number; lon: number }) => `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
  const unique = [...new Map(today.map((s) => [key(s), { lat: s.lat, lon: s.lon }])).values()];
  const points = await loadPoints(unique, plan.sourcesOff, env);
  const merged = new Map<string, MergedHour[]>(points.map((p) => [key(p), mergePoint(p)]));
  const stops: Stop[] = today.map((s, i) => ({ id: String(i), name: "", detail: "", ...s }));
  const exposures = exposuresFor(stops, (s) => merged.get(key(s)), now.midnight);

  const baselines = points.map((p) => p.baseline).filter((b): b is number => b != null);
  const baseline = baselines.length ? baselines.reduce((a, b) => a + b, 0) / baselines.length : null;
  const outfit = recommend(exposures, plan.feel, (plan.localClimate ? localAdjust(baseline) : 0) + (plan.tune ?? 0), plan.modes ?? modesOf(plan as unknown as Record<string, unknown>));
  if (!outfit) return null;

  const c = COPY[plan.lang];
  const fmt = (ts: number) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ts * 1000));
  const { title, body } = notificationCopy(c, outfit, fmt, plan.unit, namer(plan.lang, plan.style));
  return { title, body, lang: plan.lang, dir: c.dir, url: "/" };
};

const vapid = (env: Env): VapidKeys | null =>
  env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_JWK
    ? { publicKey: env.VAPID_PUBLIC_KEY, privateJwk: env.VAPID_PRIVATE_JWK, subject: env.VAPID_SUBJECT || "mailto:onion@tomerchermesh.com" }
    : null;

export const pushEnabled = (env: Env) => (vapid(env) && env.FEEDBACK_DB ? env.VAPID_PUBLIC_KEY! : null);

const unavailable = () => Response.json({ error: "unavailable" }, { status: 503 });

/** Save or update this device's reminder */
export const handleReminderSave = async (body: unknown, env: Env): Promise<Response> => {
  if (!pushEnabled(env)) return unavailable();
  const b = (body ?? {}) as Record<string, unknown>;
  const sub = cleanSub(b.subscription);
  const plan = cleanPlan(b.plan);
  const schedule = cleanSchedule(b.schedule);
  if (!sub || !plan || !schedule || !validZone(b.tz)) return Response.json({ error: "bad_request" }, { status: 400 });
  const id = await idFor(sub.endpoint);
  await env.FEEDBACK_DB!.prepare(
    `INSERT INTO reminders (id, sub, plan, schedule, tz) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET sub = excluded.sub, plan = excluded.plan, schedule = excluded.schedule, tz = excluded.tz, updated_at = datetime('now')`,
  )
    .bind(id, JSON.stringify(sub), JSON.stringify(plan), JSON.stringify(schedule), b.tz)
    .run();
  return Response.json({ ok: true });
};

export const handleReminderDelete = async (body: unknown, env: Env): Promise<Response> => {
  if (!env.FEEDBACK_DB) return unavailable();
  const endpoint = (body as { endpoint?: unknown })?.endpoint;
  if (typeof endpoint !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  await env.FEEDBACK_DB.prepare("DELETE FROM reminders WHERE id = ?").bind(await idFor(endpoint)).run();
  return Response.json({ ok: true });
};

const loadRow = async (env: Env, endpoint: string) =>
  env.FEEDBACK_DB!.prepare("SELECT * FROM reminders WHERE id = ?").bind(await idFor(endpoint)).first<Row>();

/** Send this device's reminder right now, so you can see what it looks like */
export const handleReminderTest = async (body: unknown, env: Env): Promise<Response> => {
  const keys = vapid(env);
  if (!keys || !env.FEEDBACK_DB) return unavailable();
  const endpoint = (body as { endpoint?: unknown })?.endpoint;
  if (typeof endpoint !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  const row = await loadRow(env, endpoint);
  if (!row) return Response.json({ error: "not_found" }, { status: 404 });
  const plan = JSON.parse(row.plan) as ReminderPlan;
  const c = COPY[plan.lang];
  const advice = (await adviceFor(plan, row.tz, env)) ?? { title: "Onion", body: c.reminderNoPlan, lang: plan.lang, dir: c.dir, url: "/" };
  const result = await sendPush(JSON.parse(row.sub), advice, keys);
  if (result === "gone") await env.FEEDBACK_DB.prepare("DELETE FROM reminders WHERE id = ?").bind(row.id).run();
  return Response.json({ ok: result === "sent", result });
};

/** Called by the cron Worker: send to everyone whose time has come and who hasn't had today's yet */
export const handleReminderTick = async (request: Request, env: Env): Promise<Response> => {
  const keys = vapid(env);
  if (!keys || !env.FEEDBACK_DB || !env.TICK_KEY) return unavailable();
  if (request.headers.get("X-Tick-Key") !== env.TICK_KEY) return Response.json({ error: "forbidden" }, { status: 403 });

  const t = Date.now() / 1000;
  const { results } = await env.FEEDBACK_DB.prepare("SELECT * FROM reminders LIMIT 1000").bind().all<Row>();
  let sent = 0;
  for (const row of results) {
    const schedule = JSON.parse(row.schedule) as Schedule;
    const now = localNow(t, row.tz);
    if (!schedule.days.includes(now.weekday) || row.last_sent === now.date) continue;
    const at = schedule.weekendAt && schedule.weekend.includes(now.weekday) ? schedule.weekendAt : schedule.at;
    const late = now.minutes - toMinutes(at);
    // Ticks come every few minutes; anything later than half an hour is no longer a morning nudge
    if (late < 0 || late > 30) continue;
    try {
      const advice = await adviceFor(JSON.parse(row.plan), row.tz, env, t);
      const result = advice ? await sendPush(JSON.parse(row.sub), advice, keys) : "sent";
      if (result === "gone") await env.FEEDBACK_DB.prepare("DELETE FROM reminders WHERE id = ?").bind(row.id).run();
      else await env.FEEDBACK_DB.prepare("UPDATE reminders SET last_sent = ? WHERE id = ?").bind(now.date, row.id).run();
      if (result === "sent" && advice) sent++;
    } catch (error) {
      console.error("reminder failed:", error);
    }
  }
  return Response.json({ ok: true, sent });
};

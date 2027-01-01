// Morning reminder in the browser: support checks, push subscription, and keeping the server's copy of
// the plan in step. The server gets coordinates rounded to ~1 km and times, never place names.

import { learnedTune, planForDate, Saved } from "./plan";

export interface ReminderSettings {
  on: boolean;
  /** Weekdays with a reminder, Sunday = 0 */
  days: number[];
  at: string;
  /** A different time on weekend days, or null */
  weekendAt: string | null;
}

/** Friday and Saturday in Hebrew, Saturday and Sunday otherwise */
export const weekendFor = (lang: Saved["lang"]) => (lang === "he" ? [5, 6] : [6, 0]);

export const defaultReminder = (): ReminderSettings => ({ on: false, days: [0, 1, 2, 3, 4, 5, 6], at: "07:00", weekendAt: "09:00" });

const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** "ok", "install" (iPhone in Safari: add to the Home Screen first) or "unsupported" */
export const pushSupport = (): "ok" | "install" | "unsupported" => {
  if (isIos() && !standalone()) return "install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  return "ok";
};

const keyBytes = (b64: string) => {
  const s = atob(b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4));
  return Uint8Array.from(s, (ch) => ch.charCodeAt(0));
};

const registration = () => navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready);

export const currentSubscription = async () => {
  if (pushSupport() !== "ok") return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
};

/** Ask for permission and subscribe. Throws "denied" when notifications are blocked. */
export const subscribe = async (vapidKey: string) => {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("denied");
  const reg = await registration();
  return (
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(vapidKey) }))
  );
};

const post = (path: string, body: unknown) =>
  fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });

const slim = (stops: Saved["week"][number]) =>
  stops.map((s) => ({
    lat: Math.round(s.lat * 100) / 100,
    lon: Math.round(s.lon * 100) / 100,
    from: s.from,
    to: s.to,
  }));

/** Send the server what it needs to work out tomorrow's advice */
export const syncReminder = (sub: PushSubscription, saved: Saved, r: ReminderSettings) =>
  post("/api/reminder", {
    subscription: sub.toJSON(),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    schedule: { days: r.days, at: r.at, weekendAt: r.weekendAt, weekend: weekendFor(saved.lang) },
    plan: {
      week: saved.week.map(slim),
      // Dates that differ from the routine (a one-off plan or calendar events), as they really are
      dated: Object.fromEntries([...new Set([...Object.keys(saved.dated), ...Object.keys(saved.events)])].map((k) => [k, slim(planForDate(saved, k))])),
      modes: saved.modes,
      feel: saved.feel,
      lang: saved.lang,
      unit: saved.unit,
      style: saved.style,
      sourcesOff: saved.sourcesOff,
      localClimate: saved.localClimate,
      // What the thermometer answers taught, so the notification matches the app
      tune: learnedTune(saved),
    },
  });

export const testReminder = (sub: PushSubscription) => post("/api/reminder/test", { endpoint: sub.endpoint });

export const stopReminder = async (sub: PushSubscription | null) => {
  if (!sub) return;
  await post("/api/reminder/delete", { endpoint: sub.endpoint }).catch(() => undefined);
  await sub.unsubscribe().catch(() => undefined);
};

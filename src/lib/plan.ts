/** Days from today: 0 is today, up to 6 */
export type Day = number;

export const WEEK = 7;
export type Feel = "cold" | "normal" | "warm";
export type Lang = "he" | "en";
export type Unit = "c" | "f";
export type Tab = "outfit" | "plan" | "trip" | "how" | "settings";
/** Ways of getting around; you can pick more than one */
export type Mode = "walk" | "transit" | "bike" | "motorbike" | "car";
export const MODES: Mode[] = ["walk", "transit", "bike", "motorbike", "car"];

/** How a day's advice felt */
export type Felt = "cold" | "right" | "hot";

/** Answers from the last ten days that had one, newest first */
export const recentFelt = (s: Saved): { date: string; felt: Felt }[] =>
  Object.entries(s.felt ?? {})
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 10)
    .map(([date, felt]) => ({ date, felt }));

/**
 * What the answers have taught: each "too cold" in the last ten answers makes the advice read the
 * day half a degree colder (so it dresses you warmer), each "too warm" half a degree warmer, and a
 * "just right" takes an old answer's place. Capped at three degrees either way.
 */
export const learnedTune = (s: Saved): number => {
  const sum = recentFelt(s).reduce((t, x) => t + (x.felt === "cold" ? -0.5 : x.felt === "hot" ? 0.5 : 0), 0);
  return Math.max(-3, Math.min(3, sum));
};

export interface Place {
  name: string;
  detail: string;
  lat: number;
  lon: number;
}

export interface Stop {
  id: string;
  name: string;
  detail: string;
  lat: number;
  lon: number;
  /** "HH:MM", local device time */
  from: string;
  to: string;
  fromCalendar?: boolean;
}

export interface TripRec {
  id: string;
  place: Place | null;
  start: string | null;
  end: string | null;
  checked: string[];
  /** The packing list as last worked out, kept for when the forecast no longer covers the dates */
  pack?: import("./packing").PackItem[];
}

export interface Saved {
  /** Older saves kept one plan for every day; read once to seed the weekly routine */
  stops?: Stop[];
  /** The usual plan for each weekday, Sunday first (Date.getDay order) */
  week: Stop[][];
  /** One-off plans for a date ("YYYY-MM-DD"), from editing just that day */
  dated: Record<string, Stop[]>;
  /** Calendar events for a date. They sit on top of that day's plan and take over its hours. */
  events: Record<string, Stop[]>;
  feel: Feel;
  lang: Lang;
  unit: Unit;
  /** Where new stops start. Null until the user shares a location or picks a place. */
  home: Place | null;
  /** Move the first hand-added stop to the device location on every open */
  autoLocate: boolean;
  /** The user connected Google Calendar at least once on this device */
  calendarLinked: boolean;
  /** Shift thresholds by what the place's past week was like */
  localClimate: boolean;
  /** Clothing style: what the items look like and are called */
  style: import("./styles").Style;
  /** Forecast sources the user switched off */
  sourcesOff: import("../../shared/types").SourceId[];
  /** Every way you get around; together they shape the whole outfit */
  modes: Mode[];
  /** Older saves had a single way of getting around; read once into modes */
  mode?: Mode;
  /** Older saves had one trip; read once into trips */
  trip?: { place: Place | null; start: string | null; end: string | null; checked: string[] };
  /** Saved trips: where, which dates (YYYY-MM-DD), what's packed, and the last list worked out */
  trips: TripRec[];
  /** Morning reminder settings on this device */
  reminder: import("./reminder").ReminderSettings;
  /** What today's advice was, per date: the outer piece and how many layers, to ask about the next day */
  worn: Record<string, { kind: string; layers: number }>;
  /** How each day's advice felt, per date, from the thermometer question */
  felt: Record<string, Felt>;
  /** The date the question was put off ("not now"), so it waits until tomorrow */
  feltSkip: string;
}

const KEY = "onion:v1";

export const newId = () => Math.random().toString(36).slice(2, 10);

export const defaultStops = (home: Place): Stop[] => [{ id: newId(), ...home, from: "08:00", to: "22:00" }];

const guessLang = (): Lang => (navigator.language?.toLowerCase().startsWith("he") ? "he" : "en");

export const freshSaved = (): Saved => {
  const lang = guessLang();
  // Fahrenheit for the few places that still use it
  const unit: Unit = /^en-(US|LR|MM)|-(BS|BZ|KY|PW)$/i.test(navigator.language ?? "") ? "f" : "c";
  // No made-up starting place: Onion waits for a location or a search
  return { week: [[], [], [], [], [], [], []], dated: {}, events: {}, feel: "normal", lang, unit, home: null, autoLocate: false, calendarLinked: false, localClimate: true, style: "casual", sourcesOff: [], modes: ["walk"], trips: [], reminder: { on: false, days: [0, 1, 2, 3, 4, 5, 6], at: "07:00", weekendAt: "09:00" }, worn: {}, felt: {}, feltSkip: "" };
};

export const loadSaved = (): Saved => {
  const fresh = freshSaved();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>;
      // Older saves lack the newer settings; fill them in
      const old = Array.isArray(s.stops) ? s.stops : [];
      // Stops used to carry an indoors flag and their own way of getting there; both are gone
      // A stop missing its times or place would break the app, so it's dropped
      const valid = (x: Stop) =>
        !!x && /^\d\d:\d\d$/.test(String(x.from)) && /^\d\d:\d\d$/.test(String(x.to)) && Number.isFinite(x.lat) && Number.isFinite(x.lon);
      const clean = (list: Stop[]) =>
        (Array.isArray(list) ? list : [])
          .filter(valid)
          .map(({ id, name, detail, lat, lon, from, to, fromCalendar }) => ({ id: id || newId(), name: name || "", detail: detail || "", lat, lon, from, to, ...(fromCalendar ? { fromCalendar } : {}) }));
      const week = (Array.isArray(s.week) && s.week.length === 7 ? s.week : Array.from({ length: 7 }, () => old)).map(clean);
      // One-off plans and events for days that have passed are no use any more
      const today = dateKey(dayStart(0));
      const events: Record<string, Stop[]> = {};
      Object.entries(s.events ?? {}).forEach(([k, v]) => k >= today && v.length && (events[k] = clean(v)));
      const dated: Record<string, Stop[]> = {};
      Object.entries(s.dated ?? {}).forEach(([k, v]) => {
        if (k < today) return;
        // Calendar stops used to be written into the date's plan; they move out to events
        const fromCal = clean(v.filter((x) => x.fromCalendar));
        const rest = clean(v.filter((x) => !x.fromCalendar));
        if (fromCal.length) events[k] = [...(events[k] ?? []), ...fromCal];
        // A one-off that was only the routine plus those events isn't a one-off any more
        const [y, m, d] = k.split("-").map(Number);
        const sig = (list: Stop[]) => JSON.stringify(sortStops(list).map((x) => [x.name, x.from, x.to, x.lat, x.lon]));
        const same = fromCal.length > 0 && sig(rest) === sig(week[new Date(y, m - 1, d).getDay()] ?? []);
        if (rest.length && !same) dated[k] = rest;
      });
      // The question only looks back a day, and the learning ten answers, so a month is plenty
      const monthAgo = dateKey(dayStart(-30 as Day));
      const recent = <T,>(o: Record<string, T> | undefined) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => k >= monthAgo));
      const worn = recent(s.worn);
      const felt = recent(s.felt);
      const modes = Array.isArray(s.modes) && s.modes.length ? s.modes.filter((m) => MODES.includes(m)) : [s.mode ?? "walk"];
      const first = week.flat()[0];
      if (week.some((d) => d.length) || s.home)
        return {
          ...fresh,
          ...s,
          stops: undefined,
          trip: undefined,
          trips: Array.isArray(s.trips)
            ? s.trips
            : s.trip?.place
              ? [{ id: Math.random().toString(36).slice(2, 10), ...s.trip }]
              : [],
          week,
          dated,
          events,
          worn,
          felt,
          modes: modes.length ? modes : ["walk"],
          mode: undefined,
          sourcesOff: Array.isArray(s.sourcesOff) ? s.sourcesOff : [],
          home: s.home ?? (first ? { name: first.name, detail: first.detail, lat: first.lat, lon: first.lon } : null),
        };
    }
  } catch {
    // Storage can be blocked or hold an older shape; start fresh
  }
  return fresh;
};

export const clearSaved = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear
  }
};

export const save = (s: Saved) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Private mode or full storage: the plan just won't be remembered
  }
};

/** Local calendar date as "YYYY-MM-DD" */
export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The plan you edit for a day: a one-off for that date if there is one, otherwise that weekday's routine */
export const basePlanFor = (s: Saved, day: Day): Stop[] => {
  const d = dayStart(day);
  return s.dated[dateKey(d)] ?? s.week[d.getDay()] ?? [];
};

/** That date's calendar events */
export const eventsFor = (s: Saved, day: Day): Stop[] => s.events[dateKey(dayStart(day))] ?? [];

const toHHMM = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};

/** [start, end) in minutes from midnight; an end before the start runs past midnight */
const span = (s: Stop): [number, number] => {
  const a = minutes(s.from);
  let b = minutes(s.to);
  if (b <= a) b += 1440;
  return [a, b];
};

/**
 * Events take over their hours: each plan stop keeps only the parts outside every event, so an
 * 08:00–18:00 office with a 12:00–14:00 dentist becomes 08:00–12:00 and 14:00–18:00. Scraps under
 * a quarter of an hour are dropped.
 */
export const cutAround = (plan: Stop[], events: Stop[]): Stop[] => {
  if (!events.length) return plan;
  const holes = events.map(span);
  return plan.flatMap((stop) => {
    let parts: [number, number][] = [span(stop)];
    for (const [ha, hb] of holes)
      parts = parts.flatMap(([a, b]) => {
        if (hb <= a || ha >= b) return [[a, b] as [number, number]];
        const keep: [number, number][] = [];
        if (ha > a) keep.push([a, ha]);
        if (hb < b) keep.push([hb, b]);
        return keep;
      });
    return parts
      .filter(([a, b]) => b - a >= 15)
      .map(([a, b], i) => ({ ...stop, id: i ? `${stop.id}~${i}` : stop.id, from: toHHMM(a), to: toHHMM(b) }));
  });
};

/** A date ("YYYY-MM-DD") as it really is: its plan with that date's calendar events cut into it */
export const planForDate = (s: Saved, key: string): Stop[] => {
  const [y, m, d] = key.split("-").map(Number);
  const base = s.dated[key] ?? s.week[new Date(y, m - 1, d).getDay()] ?? [];
  const events = s.events[key] ?? [];
  return [...cutAround(base, events), ...events];
};

/** The day as it really is: the plan with that date's calendar events cut into it */
export const planFor = (s: Saved, day: Day): Stop[] => planForDate(s, dateKey(dayStart(day)));

export type Scope = "week" | "date";

/** Write a day's plan to its weekday routine or to just that date */
export const withPlan = (s: Saved, day: Day, stops: Stop[], scope: Scope): Saved => {
  const d = dayStart(day);
  if (scope === "date") return { ...s, dated: { ...s.dated, [dateKey(d)]: stops } };
  return { ...s, week: s.week.map((w, i) => (i === d.getDay() ? stops : w)) };
};

/** Apply a change to every plan: each weekday and each one-off */
export const mapPlans = (s: Saved, fn: (stops: Stop[]) => Stop[]): Saved => ({
  ...s,
  week: s.week.map(fn),
  dated: Object.fromEntries(Object.entries(s.dated).map(([k, v]) => [k, fn(v)])),
});

/** Midnight of the chosen day, as a local Date */
export const dayStart = (day: Day): Date => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + day);
  return d;
};

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** Unix-second range for a stop on the chosen day. An end before the start runs past midnight. */
export const stopRange = (stop: Stop, day: Day): [number, number] => {
  const base = dayStart(day).getTime() / 1000;
  const from = minutes(stop.from);
  let to = minutes(stop.to);
  if (to <= from) to += 24 * 60;
  return [base + from * 60, base + to * 60];
};

export const sortStops = (stops: Stop[]) => [...stops].sort((a, b) => minutes(a.from) - minutes(b.from));

export const fmtHour = (t: number) => {
  const d = new Date(t * 1000);
  return `${String(d.getHours()).padStart(2, "0")}:00`;
};

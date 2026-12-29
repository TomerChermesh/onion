/** Days from today: 0 is today, up to 6 */
export type Day = number;

export const WEEK = 7;
export type Feel = "cold" | "normal" | "warm";
export type Lang = "he" | "en";
export type Unit = "c" | "f";
export type Tab = "outfit" | "plan" | "trip" | "how" | "settings";
/** How you get to a place */
export type Mode = "walk" | "bike" | "transit" | "car";
export const MODES: Mode[] = ["walk", "transit", "bike", "car"];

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
  /** Indoors the weather doesn't count; only getting there and back does. Missing means outdoors. */
  indoor?: boolean;
  /** How you get there, when it differs from the usual */
  mode?: Mode;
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
  /** One-off plans for a date ("YYYY-MM-DD"), from editing just that day or a calendar import */
  dated: Record<string, Stop[]>;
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
  /** How you usually get around */
  mode: Mode;
  /** Older saves had one trip; read once into trips */
  trip?: { place: Place | null; start: string | null; end: string | null; checked: string[] };
  /** Saved trips: where, which dates (YYYY-MM-DD), what's packed, and the last list worked out */
  trips: TripRec[];
  /** Morning reminder settings on this device */
  reminder: import("./reminder").ReminderSettings;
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
  return { week: [[], [], [], [], [], [], []], dated: {}, feel: "normal", lang, unit, home: null, autoLocate: false, calendarLinked: false, localClimate: true, style: "casual", sourcesOff: [], mode: "walk", trips: [], reminder: { on: false, days: [0, 1, 2, 3, 4, 5, 6], at: "07:00", weekendAt: "09:00" } };
};

export const loadSaved = (): Saved => {
  const fresh = freshSaved();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>;
      // Older saves lack the newer settings; fill them in
      const old = Array.isArray(s.stops) ? s.stops : [];
      const week = Array.isArray(s.week) && s.week.length === 7 ? s.week : Array.from({ length: 7 }, () => old);
      // One-off plans for days that have passed are no use any more
      const today = dateKey(dayStart(0));
      const dated = Object.fromEntries(Object.entries(s.dated ?? {}).filter(([k]) => k >= today));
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

/** The plan for a day: a one-off for that date if there is one, otherwise that weekday's routine */
export const planFor = (s: Saved, day: Day): Stop[] => {
  const d = dayStart(day);
  return s.dated[dateKey(d)] ?? s.week[d.getDay()] ?? [];
};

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

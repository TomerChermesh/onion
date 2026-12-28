/** Days from today: 0 is today, up to 6 */
export type Day = number;

export const WEEK = 7;
export type Feel = "cold" | "normal" | "warm";
export type Lang = "he" | "en";
export type Unit = "c" | "f";
export type Tab = "outfit" | "plan" | "how" | "settings";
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

export interface Saved {
  stops: Stop[];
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
  return { stops: [], feel: "normal", lang, unit, home: null, autoLocate: false, calendarLinked: false, localClimate: true, style: "casual", sourcesOff: [], mode: "walk" };
};

export const loadSaved = (): Saved => {
  const fresh = freshSaved();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>;
      // Older saves lack the newer settings; fill them in
      if (Array.isArray(s.stops)) return { ...fresh, ...s, stops: s.stops, sourcesOff: Array.isArray(s.sourcesOff) ? s.sourcesOff : [], home: s.home ?? (s.stops[0] ? { name: s.stops[0].name, detail: s.stops[0].detail, lat: s.stops[0].lat, lon: s.stops[0].lon } : null) };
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

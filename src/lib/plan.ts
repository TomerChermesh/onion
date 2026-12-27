export type Day = "today" | "tomorrow";
export type Feel = "cold" | "normal" | "warm";
export type Lang = "he" | "en";
export type Unit = "c" | "f";
export type Tab = "outfit" | "plan" | "settings";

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

export interface Saved {
  stops: Stop[];
  feel: Feel;
  lang: Lang;
  unit: Unit;
  /** Where new stops start */
  home: Place;
  /** Move the first hand-added stop to the device location on every open */
  autoLocate: boolean;
  /** The user connected Google Calendar at least once on this device */
  calendarLinked: boolean;
}

const KEY = "onion:v1";

export const newId = () => Math.random().toString(36).slice(2, 10);

export const defaultHome = (lang: Lang): Place => ({
  name: lang === "he" ? "תל אביב-יפו" : "Tel Aviv-Yafo",
  detail: lang === "he" ? "ישראל" : "Israel",
  lat: 32.08,
  lon: 34.78,
});

export const defaultStops = (home: Place): Stop[] => [{ id: newId(), ...home, from: "08:00", to: "22:00" }];

const guessLang = (): Lang => (navigator.language?.toLowerCase().startsWith("he") ? "he" : "en");

export const freshSaved = (): Saved => {
  const lang = guessLang();
  const home = defaultHome(lang);
  // Fahrenheit for the few places that still use it
  const unit: Unit = /^en-(US|LR|MM)|-(BS|BZ|KY|PW)$/i.test(navigator.language ?? "") ? "f" : "c";
  return { stops: defaultStops(home), feel: "normal", lang, unit, home, autoLocate: false, calendarLinked: false };
};

export const loadSaved = (): Saved => {
  const fresh = freshSaved();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>;
      // Older saves lack the newer settings; fill them in
      if (Array.isArray(s.stops) && s.stops.length) return { ...fresh, ...s, stops: s.stops };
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
  if (day === "tomorrow") d.setDate(d.getDate() + 1);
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

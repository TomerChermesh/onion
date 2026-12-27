export type Day = "today" | "tomorrow";
export type Feel = "cold" | "normal" | "warm";
export type Lang = "he" | "en";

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
}

const KEY = "onion:v1";

export const newId = () => Math.random().toString(36).slice(2, 10);

export const defaultStops = (lang: Lang): Stop[] => [
  {
    id: newId(),
    name: lang === "he" ? "תל אביב-יפו" : "Tel Aviv-Yafo",
    detail: lang === "he" ? "ישראל" : "Israel",
    lat: 32.08,
    lon: 34.78,
    from: "08:00",
    to: "22:00",
  },
];

const guessLang = (): Lang => (navigator.language?.toLowerCase().startsWith("he") ? "he" : "en");

export const loadSaved = (): Saved => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Saved;
      if (Array.isArray(s.stops) && s.stops.length) return s;
    }
  } catch {
    // Storage can be blocked or hold an older shape; start fresh
  }
  const lang = guessLang();
  return { stops: defaultStops(lang), feel: "normal", lang };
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

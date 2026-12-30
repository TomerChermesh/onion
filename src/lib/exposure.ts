import { MergedHour } from "./aggregate";
import { sortStops, Stop } from "./plan";

/** A stretch of the day at one place, with the forecast hours that fall inside it */
export interface Exposure {
  name: string;
  hours: MergedHour[];
}

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export const exposuresFor = (
  stops: Stop[],
  hoursOf: (s: Stop) => MergedHour[] | undefined,
  /** Unix seconds of local midnight on the day; the server works it out for the user's time zone */
  base: number,
): Exposure[] =>
  sortStops(stops).flatMap((s) => {
    const all = hoursOf(s);
    if (!all?.length) return [];
    const from = minutes(s.from);
    let to = minutes(s.to);
    if (to <= from) to += 24 * 60;
    const a = base + from * 60;
    const b = base + to * 60;
    // An hour counts if any part of it falls inside the stop
    const hours = all.filter((h) => h.t + 3600 > a && h.t < b);
    return hours.length ? [{ name: s.name, hours }] : [];
  });

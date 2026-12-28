import { MergedHour } from "./aggregate";
import { Mode, sortStops, Stop } from "./plan";

/**
 * A stretch of the day spent in the weather. Outdoor stops count whole. An indoor stop counts only
 * for getting there and leaving, in the hour you're on the move, and how you travel decides how much
 * of that weather reaches you (see recommend).
 */
export interface Exposure {
  name: string;
  hours: MergedHour[];
  mode: Mode;
  kind: "stay" | "arrive" | "leave";
  /** "HH:MM" of the move, for arrive and leave */
  at?: string;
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
  usual: Mode,
): Exposure[] => {
  const list: Exposure[] = [];
  const ordered = sortStops(stops);

  ordered.forEach((s, i) => {
    const all = hoursOf(s);
    if (!all?.length) return;
    const from = minutes(s.from);
    let to = minutes(s.to);
    if (to <= from) to += 24 * 60;

    if (!s.indoor) {
      const a = base + from * 60;
      const b = base + to * 60;
      const hours = all.filter((h) => h.t + 3600 > a && h.t < b);
      if (hours.length) list.push({ name: s.name, hours, mode: "walk", kind: "stay" });
      return;
    }

    const mode = s.mode ?? usual;
    const hourAt = (min: number) => all.find((h) => h.t <= base + min * 60 && base + min * 60 < h.t + 3600);
    // On the way there you're out in the quarter hour before arriving
    const arrive = hourAt(Math.max(0, from - 15));
    if (arrive) list.push({ name: s.name, hours: [arrive], mode, kind: "arrive", at: s.from });
    // Straight on to the next place: that trip is counted once, as arriving there
    const next = ordered[i + 1];
    const backToBack = next && Math.abs(minutes(next.from) - (to % (24 * 60))) <= 15;
    const leave = hourAt(to);
    if (leave && !backToBack) list.push({ name: s.name, hours: [leave], mode, kind: "leave", at: s.to });
  });

  return list;
};

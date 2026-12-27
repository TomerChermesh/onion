import { HourPoint, PointForecast, Sky, SourceId } from "../../shared/types";

/** One hour after combining every source that answered for it. */
export interface MergedHour {
  t: number;
  temp: number;
  feels: number;
  pop: number;
  precip: number;
  wind: number;
  /** Strongest gust any source expects, km/h */
  gust: number;
  uv: number;
  sky: Sky;
  /** Highest minus lowest temperature across sources for this hour */
  spread: number;
  sources: SourceId[];
}

const SEVERITY: Sky[] = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

const numbers = (list: (number | null)[]) => list.filter((v): v is number => v != null && Number.isFinite(v));

/** The most common sky; on a tie the wetter one wins, since that's the one you dress for. */
const pickSky = (skies: Sky[]): Sky => {
  const count = new Map<Sky, number>();
  skies.forEach((s) => count.set(s, (count.get(s) ?? 0) + 1));
  return [...count.entries()].sort((a, b) => b[1] - a[1] || SEVERITY.indexOf(b[0]) - SEVERITY.indexOf(a[0]))[0][0];
};

export const mergePoint = (point: PointForecast): MergedHour[] => {
  const byHour = new Map<number, { id: SourceId; h: HourPoint }[]>();
  for (const source of point.sources) {
    if (!source.ok) continue;
    for (const h of source.hours) {
      const t = Math.floor(h.t / 3600) * 3600;
      const list = byHour.get(t) ?? [];
      list.push({ id: source.id, h });
      byHour.set(t, list);
    }
  }

  return [...byHour.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([t, list]) => {
      const temps = list.map((x) => x.h.temp);
      const feels = numbers(list.map((x) => x.h.feels));
      const pops = numbers(list.map((x) => x.h.pop));
      const precips = numbers(list.map((x) => x.h.precip));
      const winds = numbers(list.map((x) => x.h.wind));
      const gusts = numbers(list.map((x) => x.h.gust));
      const uvs = numbers(list.map((x) => x.h.uv));
      const temp = median(temps);
      return {
        t,
        temp,
        feels: feels.length ? median(feels) : temp,
        pop: pops.length ? mean(pops) : 0,
        precip: precips.length ? mean(precips) : 0,
        wind: winds.length ? mean(winds) : 0,
        // Gusts are what knock an umbrella inside out, so the highest one counts
        gust: gusts.length ? Math.max(...gusts) : winds.length ? mean(winds) * 1.4 : 0,
        uv: uvs.length ? Math.max(...uvs) : 0,
        sky: pickSky(list.map((x) => x.h.sky)),
        spread: Math.max(...temps) - Math.min(...temps),
        sources: list.map((x) => x.id),
      };
    });
};

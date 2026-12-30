import { MergedHour } from "../lib/aggregate";
import { Exposure } from "../lib/exposure";
import { Copy, deg } from "../lib/i18n";
import { Day, Feel, fmtHour, Mode, Unit } from "../lib/plan";
import { Layer, recommend } from "../lib/recommend";
import { ItemKind, Namer, Style } from "../lib/styles";
import { itemArt } from "./Garments";
import { SkyIcon } from "./SkyIcon";

const SEVERITY = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];
const worst = (hs: MergedHour[]) => hs.reduce((w, h) => (SEVERITY.indexOf(h.sky) > SEVERITY.indexOf(w.sky) ? h : w), hs[0]);

/**
 * The rest of the day in up to six slots across the screen: the hour, the sky, the temperature,
 * the chance of rain, and the piece you'd have on as your outer layer then. Where that piece
 * changes (a hoodie on, a raincoat for the evening) it's highlighted, so the changes stand out
 * without a separate list.
 */
export const DayTimeline = ({
  stops,
  day,
  feel,
  climate,
  modes,
  style,
  unit,
  c,
  names,
}: {
  stops: Exposure[];
  day: Day;
  feel: Feel;
  climate: number;
  modes: Mode[];
  style: Style;
  unit: Unit;
  c: Copy;
  names: Namer;
}) => {
  const byTime = new Map<number, MergedHour>();
  stops.forEach((s) => s.hours.forEach((h) => byTime.set(h.t, h)));
  const now = Date.now() / 1000;
  // Today, only what's still ahead
  const hours = [...byTime.values()].sort((a, b) => a.t - b.t).filter((h) => day !== 0 || h.t + 3600 > now);
  const whole = recommend(stops, feel, climate, modes);
  if (hours.length < 3 || !whole) return null;

  const step = Math.ceil(hours.length / 6);
  const slots = Array.from({ length: Math.ceil(hours.length / step) }, (_, i) => hours.slice(i * step, (i + 1) * step));

  // Layers come off from the outside and go back on in the same order, so each slot wears the
  // first few of the day's layers and shows the outermost one; with none, the top
  const wear = (hs: MergedHour[]): ItemKind => {
    const o = recommend([{ name: "", hours: hs }], feel, climate, modes)!;
    const n = Math.min(o.layers.length, whole.layers.length);
    return n ? (whole.layers[n - 1] as Layer) : whole.top;
  };
  const kinds = slots.map(wear);

  return (
    <section className="pt-5" aria-labelledby="day-title">
      <h2 id="day-title" className="text-[18px] font-bold text-ink">
        {c.dayTitle}
      </h2>
      <ol
        className="mt-2.5 grid rounded-[22px] bg-white/70 px-1 py-2.5"
        style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}
      >
        {slots.map((g, i) => {
          const h = g[0];
          const kind = kinds[i];
          const changed = i === 0 || kind !== kinds[i - 1];
          const pop = Math.round(Math.max(...g.map((x) => x.pop)));
          const isNow = day === 0 && i === 0 && h.t <= now;
          const when = isNow ? c.nowShort : fmtHour(h.t);
          const label = [when, deg(h.temp, unit), c.skyNames[worst(g).sky], ...(pop >= 30 ? [c.chipRainShort(pop)] : []), names.item(kind)].join(", ");
          return (
            <li key={h.t} aria-label={label} className={`flex flex-col items-center gap-0.5 ${i ? "border-s border-ink/[0.06]" : ""}`}>
              <span aria-hidden className={`text-[13px] font-medium ${isNow ? "text-ink" : "text-ink/55"}`}>
                {when}
              </span>
              <SkyIcon sky={worst(g).sky} t={h.t} className="text-[24px] text-ink/80" />
              <span aria-hidden className="text-[18px] font-bold text-ink">
                {deg(h.temp, unit)}
              </span>
              <span aria-hidden className={`h-4 text-[12px] font-semibold ${pop >= 30 ? "text-[#2C6FB0]" : "text-transparent"}`}>
                {pop}%
              </span>
              <span aria-hidden className={`grid h-11 w-11 place-items-center rounded-2xl ${changed ? "bg-peel/30" : ""}`}>
                <svg viewBox="0 0 100 100" className={`h-10 w-10 ${changed ? "" : "opacity-35"}`}>
                  {itemArt(kind, style, `day-${i}-${kind}`)}
                </svg>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

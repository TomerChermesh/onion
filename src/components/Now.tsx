import { TbArrowDown, TbArrowUp, TbChevronDown } from "react-icons/tb";
import { Sky } from "../../shared/types";
import { MergedHour } from "../lib/aggregate";
import { Copy, deg } from "../lib/i18n";
import { Day, dayStart, Lang, Unit } from "../lib/plan";
import { SkyIcon } from "./SkyIcon";

const SEVERITY: Sky[] = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];

/** The numbers the forecast line shows; the share picture uses them too */
export const nowSummary = (day: Day, hours: MergedHour[], place: string, c: Copy, lang: Lang) => {
  const start = dayStart(day).getTime() / 1000;
  const waking = hours.filter((h) => h.t >= start + 7 * 3600 && h.t < start + 22 * 3600);
  const dayHours = waking.length ? waking : hours.filter((h) => h.t >= start && h.t < start + 86400);
  if (!dayHours.length) return null;

  const t = Date.now() / 1000;
  const current = day === 0 ? hours.find((h) => h.t <= t && t < h.t + 3600) : undefined;
  // Today's high and low run from now to midnight, so they always include the temperature shown
  const rest = current ? hours.filter((h) => h.t >= current.t && h.t < start + 86400) : [];
  const span = rest.length ? rest : dayHours;
  const worst = dayHours.reduce((w, h) => (SEVERITY.indexOf(h.sky) > SEVERITY.indexOf(w.sky) ? h : w), dayHours[0]);
  const shown = current ?? worst;
  const hi = Math.max(...span.map((h) => h.temp));
  const lo = Math.min(...span.map((h) => h.temp));
  const pop = Math.round(Math.max(...dayHours.map((h) => h.pop)));
  const when = day === 0 ? c.nowAt(place) : new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", { weekday: "long", day: "numeric", month: "short" }).format(dayStart(day));
  const iconT = current ? t : start + 13 * 3600;
  return { current, shown, hi, lo, pop, when, iconT };
};

/**
 * The forecast up front, as a weather app would show it: for today the sky and temperature right
 * now where you are, for a later day that day's sky and high. The day's high and low sit at the end.
 */
export const Now = ({
  day,
  hours,
  place,
  unit,
  c,
  lang,
  onPlace,
}: {
  /** Opens the location search; the place in the line becomes a button for it */
  onPlace?: () => void;
  day: Day;
  /** Every hour of the forecast at the place that matters now (where you are, or your first stop) */
  hours: MergedHour[];
  place: string;
  unit: Unit;
  c: Copy;
  lang: Lang;
}) => {
  const sum = nowSummary(day, hours, place, c, lang);
  if (!sum) return null;
  const { current, shown, hi, lo, pop, when, iconT } = sum;

  return (
    <section aria-label={c.nowLabel} className="flex items-center gap-3 px-1">
      <SkyIcon sky={shown.sky} t={iconT} className="shrink-0 text-[42px] text-ink/80" />
      <span className="shrink-0 text-[2.9rem] font-bold leading-none tracking-tight tabular-nums text-ink" dir="ltr">
        {deg(current ? current.temp : hi, unit)}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[16px] font-semibold text-ink">
          {c.skyNames[shown.sky]}
          {!current && pop >= 30 && <span className="font-normal text-[#2C5A86]"> · {pop}%</span>}
          {current && <span className="text-[13px] font-normal text-ink/55"> · {c.feelsNow(deg(current.feels, unit))}</span>}
        </span>
        <span className="flex min-w-0 items-center text-[13px] text-ink/60">
          {day !== 0 && <span className="shrink-0">{when} · </span>}
          {onPlace ? (
            // Where the forecast is for, and a way to change it
            <button
              type="button"
              onClick={onPlace}
              aria-label={`${day === 0 ? c.nowAt(place) : place}. ${c.changePlace}`}
              className="-my-1 -ms-1 inline-flex min-h-[32px] min-w-0 items-center gap-0.5 rounded-full px-1 font-medium text-ink/75 underline decoration-ink/25 decoration-dotted underline-offset-4 hover:text-ink"
            >
              <span className="truncate">{day === 0 ? c.nowAt(place) : place}</span>
              <TbChevronDown aria-hidden className="shrink-0 text-[14px]" />
            </button>
          ) : (
            <span className="truncate">{day === 0 ? when : place}</span>
          )}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5 text-[14px] font-medium tabular-nums" dir="ltr">
        <span className="inline-flex items-center gap-0.5 text-ink">
          <TbArrowUp aria-hidden className="text-[13px] text-copper" />
          <span className="sr-only">{c.high}</span>
          {deg(hi, unit)}
        </span>
        <span className="inline-flex items-center gap-0.5 text-ink/55">
          <TbArrowDown aria-hidden className="text-[13px] text-[#3E6E9E]" />
          <span className="sr-only">{c.low}</span>
          {deg(lo, unit)}
        </span>
      </span>
    </section>
  );
};

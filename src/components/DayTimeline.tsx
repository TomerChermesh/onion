import { useState } from "react";
import { TbArrowBarToDown, TbArrowBarUp, TbDroplet, TbUmbrella, TbWind } from "react-icons/tb";
import { MergedHour } from "../lib/aggregate";
import { Copy, deg, windFmt } from "../lib/i18n";
import { Feel, fmtHour, Unit } from "../lib/plan";
import { Exposure } from "../lib/exposure";
import { Layer, recommend } from "../lib/recommend";
import { SkyIcon } from "./SkyIcon";
import { Namer } from "../lib/styles";

interface Segment {
  stop: string;
  hours: MergedHour[];
  ex: Exposure;
}

// Long stops are cut into stretches of about four hours, so a whole day in one place
// still shows when the layers go on and come off. Stops can overlap (a calendar event inside
// a day at home), so the stretches are put back in time order.
const segmentsOf = (stops: Exposure[]): Segment[] =>
  stops
    .flatMap((s) => {
    if (s.hours.length <= 5) return s.hours.length ? [{ stop: s.name, hours: s.hours, ex: s }] : [];
    const parts = Math.ceil(s.hours.length / 4);
    const size = Math.ceil(s.hours.length / parts);
    return Array.from({ length: parts }, (_, i) => ({ stop: s.name, hours: s.hours.slice(i * size, (i + 1) * size), ex: s })).filter(
      (x) => x.hours.length,
    );
  })
    .sort((a, b) => a.hours[0].t - b.hours[0].t);

const SEVERITY = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];

export const DayTimeline = ({
  stops,
  feel,
  climate,
  unit,
  c,
  names,
}: {
  stops: Exposure[];
  feel: Feel;
  climate: number;
  unit: Unit;
  c: Copy;
  names: Namer;
}) => {
  const [all, setAll] = useState(false);
  const segments = segmentsOf(stops);
  if (segments.length < 2) return null;

  // Layers only come off from the outside and go back on in the same order,
  // so each stretch wears the first N of the day's layers
  const dayLayers = recommend(stops, feel, climate)?.layers ?? [];
  let prev: Layer[] | null = null;
  let prevWet = false;

  const rows = segments.map((seg) => {
    const o = recommend([{ name: seg.stop, hours: seg.hours, mode: seg.ex.mode }], feel, climate)!;
    // A short drive isn't worth changing for: keep on whatever you had
    const worn =
      seg.ex.mode === "car" && prev !== null ? prev : dayLayers.slice(0, Math.min(o.layers.length, dayLayers.length));
    const feels = seg.hours.map((h) => h.feels);
    const sky = seg.hours.reduce((worst, h) => (SEVERITY.indexOf(h.sky) > SEVERITY.indexOf(worst.sky) ? h : worst), seg.hours[0]);
    const wet = o.extras.includes("umbrella");

    const actions: { text: string; kind: "on" | "off" | "same" | "wet" | "rain" | "wind" }[] = [];
    if (prev === null) {
      actions.push({ text: worn.length ? c.startWith(c.and(worn.map((l) => names.inline(l)))) : c.startBare, kind: "same" });
    } else {
      const was = prev;
      worn.filter((l) => !was.includes(l)).forEach((l) => actions.push({ text: c.putOn(names.inline(l)), kind: "on" }));
      was
        .filter((l) => !worn.includes(l))
        .reverse()
        .forEach((l) => actions.push({ text: c.takeOff(names.inline(l)), kind: "off" }));
    }
    if (wet && !prevWet) actions.push({ text: c.umbrellaOut, kind: "wet" });
    // Nothing to change: say what stays on, so it's clear what you should be wearing
    if (!actions.length) actions.push({ text: worn.length ? c.keepOn(c.and(worn.map((l) => names.inline(l)))) : c.stillBare, kind: "same" });
    // Weather worth knowing about in this stretch, shown after what to do
    if (o.rain && o.rain.chance >= 40) actions.push({ text: c.rainUpTo(Math.round(o.rain.chance)), kind: "rain" });
    if (o.windiest.value >= 40) actions.push({ text: c.gusts(windFmt(o.windiest.value, unit)), kind: "wind" });

    prev = worn;
    prevWet = wet;
    const outfitNow = [names.item(o.top), ...worn.map((l) => names.item(l))].map((x, i) => (i && c.dir === "ltr" ? x.toLowerCase() : x));
    return { seg, actions, outfitNow, min: Math.min(...feels), max: Math.max(...feels), sky };
  });

  // By default only the moments when something changes: one short row each
  const moments = rows
    .map((r) => ({ ...r, todo: r.actions.filter((a) => a.kind !== "same") }))
    .filter((r, i) => r.todo.some((a) => a.kind === "on" || a.kind === "off" || a.kind === "wet") || (i === 0 && r.todo.length > 0) || r.todo.some((a) => a.kind === "wind"));
  // Two clearly labelled views, the one showing is the one selected
  const toggle = (
    <div role="radiogroup" aria-label={c.dayTitle} className="inline-flex shrink-0 rounded-full bg-ink/[0.06] p-[3px]">
      {[false, true].map((v) => (
        <button
          key={String(v)}
          type="button"
          role="radio"
          aria-checked={all === v}
          onClick={() => setAll(v)}
          className={`min-h-[32px] whitespace-nowrap rounded-full px-3 text-[13px] font-semibold transition ${
            all === v ? "bg-card text-ink shadow-[0_1px_3px_rgba(42,31,23,0.15)]" : "text-ink/55 hover:text-ink"
          }`}
        >
          {v ? c.allDayLink : c.changesTab}
        </button>
      ))}
    </div>
  );

  if (!all)
    return (
      <section aria-labelledby="day-title" className="pt-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="day-title" className="text-[17px] font-bold text-ink">
            {c.dayTitle}
          </h2>
          {toggle}
        </div>
        {moments.length ? (
          <ol className="mt-2 space-y-1.5">
            {moments.slice(0, 3).map(({ seg, todo }) => {
              const main = todo.find((a) => a.kind === "wet") ?? todo.find((a) => a.kind === "on" || a.kind === "off") ?? todo[0];
              const Icon = main.kind === "wet" ? TbUmbrella : main.kind === "rain" ? TbDroplet : main.kind === "wind" ? TbWind : main.kind === "on" ? TbArrowBarToDown : TbArrowBarUp;
              const tone =
                main.kind === "wet" ? "bg-[#EAD3DC] text-redonion" : main.kind === "on" || main.kind === "rain" ? "bg-[#DCE8F4] text-[#2C5A86]" : main.kind === "off" ? "bg-[#F7E0C8] text-[#8A4A16]" : "bg-ink/[0.07] text-ink/70";
              return (
                <li key={`${seg.stop}-${seg.hours[0].t}`} className="flex min-h-[46px] items-center gap-3 rounded-2xl bg-card px-3.5 py-1.5 shadow-[0_1px_0_rgba(42,31,23,0.06)]">
                  <span className="w-[3.1rem] shrink-0 text-[15px] font-bold tabular-nums text-ink" dir="ltr">
                    {seg.ex.at ?? fmtHour(seg.hours[0].t)}
                  </span>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-[16px] ${tone}`}>
                    <Icon aria-hidden />
                  </span>
                  {/* The change itself, then at most one weather note in grey */}
                  <span className="min-w-0 text-[15px] leading-snug text-ink/85">
                    {main.text}
                    {todo.find((a) => a !== main && (a.kind === "rain" || a.kind === "wind")) && (
                      <span className="text-ink/50"> · {todo.find((a) => a !== main && (a.kind === "rain" || a.kind === "wind"))!.text}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-2 rounded-2xl bg-card px-4 py-3 text-[15px] text-ink/70">{c.sameAllDay}</p>
        )}
      </section>
    );

  return (
    <section aria-labelledby="day-title" className="pb-4 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="day-title" className="text-[17px] font-bold text-ink">
          {c.dayTitle}
        </h2>
        {toggle}
      </div>
      <ol className="relative mt-3 space-y-0 ps-6 before:absolute before:bottom-3 before:start-[7px] before:top-3 before:w-0.5 before:rounded-full before:bg-ink/10">
        {rows.map(({ seg, actions, outfitNow, min, max, sky }) => (
          <li key={`${seg.stop}-${seg.hours[0].t}`} className="relative pb-5 last:pb-0">
            <span
              aria-hidden
              className={`absolute -start-6 top-1.5 h-4 w-4 rounded-full border-[3px] border-[#EEF0EA] ${
                actions.some((a) => a.kind === "on") ? "bg-[#4F86C0]" : actions.some((a) => a.kind === "off") ? "bg-copper" : "bg-ink/30"
              }`}
            />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[17px] font-semibold tabular-nums text-ink" dir="ltr">
                {seg.ex.at ?? `${fmtHour(seg.hours[0].t)}–${fmtHour(seg.hours[seg.hours.length - 1].t + 3600)}`}
              </span>
              <span className="text-[16px] text-ink/70">
                {seg.ex.kind === "arrive"
                  ? c.legArrive(seg.stop, c.modeNames[seg.ex.mode])
                  : seg.ex.kind === "leave"
                    ? c.legLeave(seg.stop, c.modeNames[seg.ex.mode])
                    : seg.stop}
              </span>
              <span className="inline-flex items-center gap-1 text-[15px] tabular-nums text-ink/60">
                <SkyIcon sky={sky.sky} t={sky.t} className="text-[17px]" />
                <span dir="ltr">{Math.round(min) === Math.round(max) ? deg(min, unit) : `${deg(min, unit)}–${deg(max, unit)}`}</span>
              </span>
            </div>
            <p className="mt-1 text-[15px] text-ink/65">{c.wearing(c.and(outfitNow))}</p>
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {actions.map((a) => (
                <li
                  key={a.text}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-medium ${
                    a.kind === "on"
                      ? "bg-[#DCE8F4] text-[#2C5A86]"
                      : a.kind === "off"
                        ? "bg-[#F7E0C8] text-[#8A4A16]"
                        : a.kind === "wet"
                          ? "bg-[#EAD3DC] text-redonion"
                          : a.kind === "rain" || a.kind === "wind"
                            ? "border border-ink/15 text-ink/70"
                            : "bg-ink/[0.06] text-ink/75"
                  }`}
                >
                  {a.kind === "wet" && <TbUmbrella aria-hidden />}
                  {a.kind === "rain" && <TbDroplet aria-hidden />}
                  {a.kind === "wind" && <TbWind aria-hidden />}
                  {a.text}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
};

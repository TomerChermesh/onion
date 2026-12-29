import { TbBuilding, TbCalendarEvent, TbChevronDown, TbChevronUp, TbDroplet, TbTrash, TbTrees, TbWind } from "react-icons/tb";
import { GeoPlace } from "../../shared/types";
import { MergedHour } from "../lib/aggregate";
import { Copy, deg, windFmt } from "../lib/i18n";
import { fmtHour, Lang, Mode, MODES, Stop, Unit } from "../lib/plan";
import { MODE_ICONS } from "./ModePicker";
import { PlaceSearch } from "./PlaceSearch";
import { SkyIcon } from "./SkyIcon";

export const StopRow = ({
  stop,
  hours,
  loading,
  c,
  lang,
  unit,
  canRemove,
  usual,
  open,
  onToggle,
  onChange,
  onRemove,
}: {
  stop: Stop;
  hours: MergedHour[] | null;
  loading: boolean;
  c: Copy;
  lang: Lang;
  unit: Unit;
  canRemove: boolean;
  usual: Mode;
  open: boolean;
  onToggle: () => void;
  onChange: (s: Stop) => void;
  onRemove: () => void;
}) => {
  const feels = hours?.map((h) => h.feels) ?? [];
  const pop = hours?.length ? Math.round(Math.max(...hours.map((h) => h.pop))) : 0;
  const gust = hours?.length ? Math.max(...hours.map((h) => h.gust)) : 0;
  const timeInput =
    "h-11 w-[8.25rem] rounded-xl border border-ink/15 bg-card px-2 text-center text-[16px] tabular-nums text-ink outline-none focus:border-copper focus:ring-2 focus:ring-copper/25";

  const Kind = stop.indoor ? TbBuilding : TbTrees;
  const ModeIcon = MODE_ICONS[stop.mode ?? usual];
  const summary = [`${stop.from}–${stop.to}`, stop.indoor ? c.indoor : c.outdoor, ...(stop.indoor ? [c.modeNames[stop.mode ?? usual]] : [])].join(" · ");
  const head = (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex min-h-[64px] w-full items-center gap-3 rounded-[18px] px-3.5 py-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-copper"
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[19px] ${stop.indoor ? "bg-ink/[0.07] text-ink/75" : "bg-[#E3EDDA] text-sprout"}`}>
        <Kind aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[16px] font-semibold text-ink">{stop.name}</span>
          {stop.fromCalendar && <TbCalendarEvent aria-label={c.fromCal} className="shrink-0 text-[15px] text-ink/45" />}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-[13px] text-ink/60">
          {stop.indoor && <ModeIcon aria-hidden className="shrink-0" />}
          <span className="truncate" dir="auto">{summary}</span>
        </span>
      </span>
      {feels.length > 0 && (
        <span className="flex shrink-0 items-center gap-1.5 text-[14px] tabular-nums text-ink/65">
          {pop >= 40 && <TbDroplet aria-hidden className="text-[#3E5C7A]" />}
          <span dir="ltr">{deg(Math.min(...feels), unit)}</span>
        </span>
      )}
      {open ? <TbChevronUp aria-hidden className="shrink-0 text-ink/45" /> : <TbChevronDown aria-hidden className="shrink-0 text-ink/45" />}
    </button>
  );

  if (!open)
    return <li className="rounded-[18px] bg-card shadow-[0_1px_0_rgba(42,31,23,0.06)]">{head}</li>;

  return (
    <li className="rounded-[18px] bg-card shadow-[0_0_0_2px_#2A1F17_inset,0_8px_24px_-16px_rgba(42,31,23,0.35)]">
      {head}
      <div className="px-3.5 pb-4">
      <div className="flex flex-wrap items-center gap-2">
        <PlaceSearch
          value={stop.name}
          lang={lang}
          c={c}
          onPick={(p: GeoPlace) => onChange({ ...stop, name: p.name, detail: p.detail, lat: p.lat, lon: p.lon })}
        />
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="flex items-center gap-1.5 text-[14px] text-ink/60">
            <span className="sr-only sm:not-sr-only">{c.from}</span>
            <input
              type="time"
              step={900}
              value={stop.from}
              onChange={(e) => onChange({ ...stop, from: e.target.value })}
              className={timeInput}
              aria-label={c.from}
            />
          </label>
          <label className="flex items-center gap-1.5 text-[14px] text-ink/60">
            <span className="sr-only sm:not-sr-only">{c.to}</span>
            <input
              type="time"
              step={900}
              value={stop.to}
              onChange={(e) => onChange({ ...stop, to: e.target.value })}
              className={timeInput}
              aria-label={c.to}
            />
          </label>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            title={canRemove ? c.removeStop(stop.name) : c.minOneStop}
            aria-label={c.removeStop(stop.name)}
            className="ms-auto grid h-11 w-11 place-items-center rounded-xl text-ink/50 transition hover:bg-redonion/10 hover:text-redonion disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink/50"
          >
            <TbTrash size={20} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label={c.whereKind} className="inline-flex rounded-full bg-ink/[0.06] p-1">
          {[false, true].map((inside) => {
            const on = !!stop.indoor === inside;
            const Icon = inside ? TbBuilding : TbTrees;
            return (
              <button
                key={String(inside)}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange({ ...stop, indoor: inside })}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-[15px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper ${
                  on ? "bg-card text-ink shadow-[0_2px_6px_rgba(42,31,23,0.18)]" : "text-ink/55 hover:text-ink"
                }`}
              >
                <Icon aria-hidden />
                {inside ? c.indoor : c.outdoor}
              </button>
            );
          })}
        </div>
        {stop.indoor && (() => {
          const ModeIcon = MODE_ICONS[stop.mode ?? usual];
          return (
            <label className="relative inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-ink/15 bg-card ps-3 pe-8 text-[15px] text-ink focus-within:ring-2 focus-within:ring-copper/25">
              <ModeIcon aria-hidden className="text-ink/70" />
              <span className="sr-only">{c.getThere}</span>
              <select
                value={stop.mode ?? ""}
                onChange={(e) => onChange({ ...stop, mode: (e.target.value || undefined) as Mode | undefined })}
                className="appearance-none bg-transparent pe-1 text-[15px] font-medium outline-none"
              >
                <option value="">{c.usualMode(c.modeNames[usual])}</option>
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {c.modeNames[m].charAt(0).toUpperCase() + c.modeNames[m].slice(1)}
                  </option>
                ))}
              </select>
              <TbChevronDown aria-hidden className="pointer-events-none absolute end-3 text-ink/50" />
            </label>
          );
        })()}
      </div>
      {stop.indoor && <p className="mt-2 text-[14px] text-ink/55">{c.indoorNote}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-ink/70">
        {stop.fromCalendar && (
          <span className="inline-flex items-center gap-1 text-sprout">
            <TbCalendarEvent aria-hidden /> {c.fromCal}
          </span>
        )}
        {stop.detail && <span className="truncate">{stop.detail}</span>}
        {hours && hours.length > 0 && (
          <>
            <span className="font-medium text-ink">{c.feelsRange(deg(Math.min(...feels), unit), deg(Math.max(...feels), unit))}</span>
            <span className="inline-flex items-center gap-1">
              <TbDroplet aria-hidden className={pop >= 40 ? "text-[#3E5C7A]" : ""} />
              {pop >= 15 ? c.rainUpTo(pop) : c.noRain}
            </span>
            {gust >= 25 && (
              <span className={`inline-flex items-center gap-1 ${gust >= 40 ? "text-copper" : ""}`}>
                <TbWind aria-hidden />
                {c.gusts(windFmt(gust, unit))}
              </span>
            )}
          </>
        )}
      </div>

      {loading && !hours && <div className="mt-4 h-[72px] animate-pulse rounded-xl bg-ink/[0.05]" />}
      {hours && hours.length === 0 && <p className="mt-3 text-[15px] text-ink/60">{c.noHours}</p>}
      {hours && hours.length > 0 && (
        <>
          <p className="mt-3 text-[13px] text-ink/50">
            {c.feelsShort} · <span className="text-ink/40">{c.airShort}</span>
          </p>
          <ol className="-mx-1 mt-1 flex gap-1 overflow-x-auto pb-1" aria-label={stop.name}>
            {hours.map((h) => (
              <li key={h.t} className="flex min-w-[52px] flex-col items-center gap-1 rounded-xl px-1 py-2 text-ink/80">
                <span className="text-[13px] tabular-nums text-ink/55">{fmtHour(h.t)}</span>
                <SkyIcon sky={h.sky} t={h.t} className="text-[20px] text-ink/70" />
                <span className="text-[15px] font-medium tabular-nums text-ink" title={c.feelsShort}>
                  {deg(h.feels, unit)}
                </span>
                <span className="text-[12px] tabular-nums text-ink/45" title={c.airShort}>
                  {deg(h.temp, unit)}
                </span>
                {h.pop >= 20 && <span className="text-[12px] font-medium tabular-nums text-[#3E6E9E]">{Math.round(h.pop)}%</span>}
                {h.gust >= 40 && (
                  <span
                    className="inline-flex items-center gap-0.5 text-[12px] font-medium tabular-nums text-copper"
                    title={windFmt(h.gust, unit)}
                  >
                    <TbWind aria-hidden />
                    {Math.round(unit === "f" ? h.gust / 1.609 : h.gust)}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
      </div>
    </li>
  );
};

import { TbCalendarEvent, TbChevronDown, TbChevronUp, TbDroplet, TbMapPin, TbTrash, TbWind } from "react-icons/tb";
import { GeoPlace } from "../../shared/types";
import { MergedHour } from "../lib/aggregate";
import { Copy, deg, windFmt } from "../lib/i18n";
import { fmtHour, Lang, Stop, Unit } from "../lib/plan";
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
  open: boolean;
  onToggle: () => void;
  onChange: (s: Stop) => void;
  onRemove: () => void;
}) => {
  const feels = hours?.map((h) => h.feels) ?? [];
  const pop = hours?.length ? Math.round(Math.max(...hours.map((h) => h.pop))) : 0;
  const gust = hours?.length ? Math.max(...hours.map((h) => h.gust)) : 0;
  const timeInput =
    "h-11 w-33 rounded-xl border border-ink/15 bg-card px-2 text-center text-[16px] tabular-nums text-ink outline-hidden focus:border-copper focus:ring-2 focus:ring-copper/25";

  const event = !!stop.fromCalendar;
  const Kind = event ? TbCalendarEvent : TbMapPin;
  const summary = [`\u2066${stop.from}–${stop.to}\u2069`, ...(event ? [c.calEvent] : stop.detail ? [stop.detail] : [])].join(" · ");
  const head = (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex min-h-[64px] w-full items-center gap-3 rounded-[18px] px-3.5 py-2.5 text-start outline-hidden focus-visible:ring-2 focus-visible:ring-copper"
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[19px] ${event ? "bg-[#DCE8F4] text-[#2C5A86]" : "bg-[#E3EDDA] text-sprout"}`}>
        <Kind aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold text-ink">{stop.name}</span>
        <span className="mt-0.5 block truncate text-[13px] text-ink/60" dir="auto">
          {summary}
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
      {event ? (
        <div className="flex items-start gap-3">
          <p className="flex-1 text-[15px] leading-snug text-ink/65">{c.calEventNote}</p>
          <button
            type="button"
            onClick={onRemove}
            aria-label={c.removeEvent(stop.name)}
            title={c.removeEvent(stop.name)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink/50 transition hover:bg-redonion/10 hover:text-redonion"
          >
            <TbTrash size={20} />
          </button>
        </div>
      ) : (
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
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-ink/70">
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

      {loading && !hours && <div className="mt-4 h-[72px] animate-pulse rounded-xl bg-ink/5" />}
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

import { useEffect, useMemo, useState } from "react";
import { TbCheck, TbCopy, TbDroplet, TbLoader2, TbRotate } from "react-icons/tb";
import { Sky } from "../../shared/types";
import { MergedHour, mergePoint } from "../lib/aggregate";
import { fetchForecast } from "../lib/api";
import { Copy, deg } from "../lib/i18n";
import { packFor, PackItem } from "../lib/packing";
import { dateKey, dayStart, Lang, Saved, WEEK } from "../lib/plan";
import { localAdjust, recommend } from "../lib/recommend";
import { ItemKind, Namer } from "../lib/styles";
import { itemArt } from "./Garments";
import { PlaceSearch } from "./PlaceSearch";
import { SkyIcon } from "./SkyIcon";

const SEVERITY: Sky[] = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];
const CLOTHES = new Set(["tank", "tee", "long", "overshirt", "sweater", "windbreaker", "jacket", "raincoat", "coat", "shorts", "pants", "sneakers", "flipflops", "boots", "bootsWet"]);
// Days on a trip are spent out and about
const DAY_FROM = 9;
const DAY_TO = 21;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Which day of the coming week a saved date is, or null if it has passed or is too far */
const indexOf = (key: string | null) => {
  if (!key) return null;
  for (let i = 0; i < WEEK; i++) if (dateKey(dayStart(i)) === key) return i;
  return null;
};

/**
 * Trip: a place and a few days of the coming week, and what to pack for them, worked out with the
 * same rules as the daily advice.
 */
export const Trip = ({ saved, update, c, lang, names }: { saved: Saved; update: (p: Partial<Saved>) => void; c: Copy; lang: Lang; names: Namer }) => {
  const trip = saved.trip;
  const start = indexOf(trip.start);
  const end = indexOf(trip.end);
  const range = start !== null && end !== null ? Array.from({ length: end - start + 1 }, (_, i) => start + i) : [];
  const [hours, setHours] = useState<{ key: string; hours: MergedHour[]; baseline: number | null } | "loading" | "error" | null>(null);
  const [copied, setCopied] = useState(false);
  const setTrip = (patch: Partial<Saved["trip"]>) => update({ trip: { ...trip, ...patch } });
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", o);

  const placeKey = trip.place ? `${trip.place.lat.toFixed(2)},${trip.place.lon.toFixed(2)}|${saved.sourcesOff.join(",")}` : null;
  useEffect(() => {
    if (!trip.place || !placeKey) return setHours(null);
    let stale = false;
    setHours("loading");
    fetchForecast([{ lat: trip.place.lat, lon: trip.place.lon }], saved.sourcesOff)
      .then((r) => {
        const p = r.points[0];
        if (!stale) setHours(p ? { key: placeKey, hours: mergePoint(p), baseline: p.baseline } : "error");
      })
      .catch(() => !stale && setHours("error"));
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeKey]);

  const days = useMemo(() => {
    if (!hours || typeof hours === "string") return [];
    const climate = saved.localClimate ? localAdjust(hours.baseline) : 0;
    return range
      .map((d) => {
        const base = dayStart(d).getTime() / 1000;
        const day = hours.hours.filter((h) => h.t >= base + DAY_FROM * 3600 && h.t < base + DAY_TO * 3600);
        const outfit = recommend([{ name: trip.place?.name ?? "", hours: day }], saved.feel, climate);
        return outfit && day.length ? { d, day, outfit } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hours, range.join(","), saved.feel, saved.localClimate]);

  const pack = useMemo(() => packFor(days.map((x) => x.outfit)), [days]);
  const label = (p: PackItem) =>
    p.kind === "socks" ? c.packSocks : p.kind === "underwear" ? c.packUnderwear : CLOTHES.has(p.kind) ? names.item(p.kind as ItemKind) : cap(c.extra[p.kind as keyof Copy["extra"]]);
  const checked = new Set(trip.checked);
  const toggle = (k: string) => setTrip({ checked: checked.has(k) ? trip.checked.filter((x) => x !== k) : [...trip.checked, k] });

  const pick = (d: number) => {
    // First tap starts the trip, a later day ends it, an earlier one starts over
    if (start === null || end === null || start !== end || d < start) setTrip({ start: dateKey(dayStart(d)), end: dateKey(dayStart(d)), checked: [] });
    else setTrip({ end: dateKey(dayStart(d)) });
  };

  const copyList = async () => {
    const lines = [`${c.tripTitle}: ${trip.place?.name ?? ""}`, ...pack.map((p) => `${checked.has(p.kind) ? "✓" : "☐"} ${label(p)}${p.count > 1 ? ` ×${p.count}` : ""}`)];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; nothing to do
    }
  };

  const groups: { id: PackItem["group"]; title: string }[] = [
    { id: "clothes", title: c.packClothes },
    { id: "extras", title: c.slot.extras },
    { id: "basics", title: c.packBasics },
  ];

  return (
    <section className="pb-12 pt-6">
      <h1 className="text-[2.4rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-[3rem]">{c.tripTitle}</h1>
      <p className="mt-2 max-w-[46ch] text-[17px] leading-snug text-ink/65">{c.tripIntro}</p>

      <div className="mt-6 max-w-xl">
        <span className="mb-2 block text-[15px] font-medium text-ink/70">{c.tripWhere}</span>
        <PlaceSearch
          value={trip.place?.name ?? ""}
          lang={lang}
          c={c}
          onPick={(p) => setTrip({ place: { name: p.name, detail: p.detail, lat: p.lat, lon: p.lon }, checked: [] })}
        />
        {trip.place?.detail && <p className="mt-1.5 text-[14px] text-ink/55">{trip.place.detail}</p>}
      </div>

      <div className="mt-6">
        <span className="block text-[15px] font-medium text-ink/70">{c.tripWhen}</span>
        <span className="block text-[14px] text-ink/50">{c.tripWhenHint}</span>
        <div className="mt-2 grid w-full max-w-[34rem] grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: WEEK }, (_, d) => {
            const date = dayStart(d);
            const inRange = start !== null && end !== null && d >= start && d <= end;
            const edge = d === start || d === end;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={inRange}
                aria-label={fmt({ weekday: "long", day: "numeric", month: "long" }).format(date)}
                onClick={() => pick(d)}
                className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-0.5 py-1.5 transition ${
                  edge ? "bg-ink text-paper" : inRange ? "bg-ink/15 text-ink" : "bg-card text-ink shadow-[0_1px_0_rgba(42,31,23,0.06)] hover:bg-white"
                }`}
              >
                <span className={`text-[10px] font-semibold uppercase sm:text-[11px] ${edge ? "text-paper/70" : "text-ink/50"}`}>{fmt({ month: "short" }).format(date)}</span>
                <span className="text-[20px] font-bold leading-none tabular-nums sm:text-[22px]">{date.getDate()}</span>
                <span className={`text-[11px] sm:text-[12px] ${edge ? "text-paper/80" : "text-ink/60"}`}>{fmt({ weekday: lang === "he" ? "narrow" : "short" }).format(date)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {trip.place && range.length > 0 && (
        <div className="mt-8">
          {hours === "loading" && (
            <p className="flex items-center gap-2 text-[17px] text-ink/60">
              <TbLoader2 className="animate-spin" aria-hidden /> {c.loading}
            </p>
          )}
          {hours === "error" && <p className="text-[17px] text-ink/70">{c.tripError}</p>}

          {days.length > 0 && (
            <>
              <h2 className="text-[1.5rem] font-bold tracking-tight text-ink">{c.tripDays(days.length, trip.place.name)}</h2>
              <ul className="mt-3 divide-y divide-ink/10 rounded-2xl bg-card px-4 shadow-[0_1px_0_rgba(42,31,23,0.06)]">
                {days.map(({ d, day, outfit }) => {
                  const worst = day.reduce((w, h) => (SEVERITY.indexOf(h.sky) > SEVERITY.indexOf(w.sky) ? h : w), day[0]);
                  const feels = day.map((h) => h.feels);
                  return (
                    <li key={d} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                      <span className="min-w-[7.5rem] text-[16px] font-semibold text-ink">{fmt({ weekday: "short", day: "numeric", month: "short" }).format(dayStart(d))}</span>
                      <span className="inline-flex items-center gap-1.5 text-[15px] tabular-nums text-ink/70">
                        <SkyIcon sky={worst.sky} t={worst.t} className="text-[18px]" />
                        <span dir="ltr">
                          {deg(Math.min(...feels), saved.unit)}–{deg(Math.max(...feels), saved.unit)}
                        </span>
                      </span>
                      <span className="text-[15px] text-ink/70">{c.count(outfit.count)}</span>
                      {outfit.rain && outfit.rain.chance >= 40 && (
                        <span className="inline-flex items-center gap-1 text-[15px] text-[#3E5C7A]">
                          <TbDroplet aria-hidden /> {Math.round(outfit.rain.chance)}%
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {days.length < range.length && <p className="mt-2 text-[14px] text-ink/55">{c.tripTooFar}</p>}

              <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-[1.5rem] font-bold tracking-tight text-ink">{c.tripPack}</h2>
                <div className="flex gap-2">
                  {pack.some((p) => checked.has(p.kind)) && (
                    <button
                      type="button"
                      onClick={() => setTrip({ checked: [] })}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-ink/70 hover:text-ink"
                    >
                      <TbRotate aria-hidden /> {c.tripUncheck}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={copyList}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ink/[0.06] px-4 text-[15px] font-semibold text-ink hover:bg-ink/[0.1]"
                  >
                    {copied ? <TbCheck aria-hidden /> : <TbCopy aria-hidden />}
                    {copied ? c.tripCopied : c.tripCopy}
                  </button>
                </div>
              </div>
              <p className="mt-1 text-[14px] text-ink/55">{c.tripPackHint}</p>

              {groups.map((g) => {
                const items = pack.filter((p) => p.group === g.id);
                if (!items.length) return null;
                return (
                  <div key={g.id} className="mt-5">
                    <h3 className="text-[15px] font-semibold text-ink/60">{g.title}</h3>
                    <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                      {items.map((p) => {
                        const on = checked.has(p.kind);
                        return (
                          <li key={p.kind}>
                            <button
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggle(p.kind)}
                              className={`relative flex w-full flex-col items-center gap-1 rounded-2xl p-2 pb-3 transition ${
                                on ? "bg-ink/[0.04] opacity-50" : "bg-card shadow-[0_1px_0_rgba(42,31,23,0.06)] hover:bg-white"
                              }`}
                            >
                              {p.group !== "basics" ? (
                                <svg viewBox="0 0 100 100" aria-hidden="true" className="block w-full max-w-[84px]">
                                  <g filter="url(#lift)">{itemArt(p.kind, saved.style, `trip-${p.kind}`)}</g>
                                </svg>
                              ) : (
                                <span className="grid h-[72px] place-items-center text-[2rem] font-bold tabular-nums text-ink/70">{p.count}</span>
                              )}
                              <span className="text-center text-[14px] leading-tight text-ink/80">{label(p)}</span>
                              {p.count > 1 && p.group !== "basics" && (
                                <span dir="ltr" className="absolute end-2 top-2 rounded-full bg-ink px-2 py-0.5 text-[12px] font-bold tabular-nums text-paper">×{p.count}</span>
                              )}
                              {on && (
                                <span className="absolute start-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-sprout text-paper">
                                  <TbCheck aria-hidden size={16} />
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </section>
  );
};

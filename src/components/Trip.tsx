import { useEffect, useMemo, useState } from "react";
import { TbCheck, TbChevronLeft, TbChevronRight, TbCopy, TbLoader2, TbPlus, TbRotate, TbTrash } from "react-icons/tb";
import { Sky } from "../../shared/types";
import { MergedHour, mergePoint } from "../lib/aggregate";
import { fetchForecast } from "../lib/api";
import { Copy, deg } from "../lib/i18n";
import { packFor, PackItem } from "../lib/packing";
import { dateKey, dayStart, Lang, Saved, TripRec, WEEK } from "../lib/plan";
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
const newId = () => Math.random().toString(36).slice(2, 10);

/** Which day of the coming week a saved date is, or null if it has passed or is too far */
const indexOf = (key: string | null) => {
  if (!key) return null;
  for (let i = 0; i < WEEK; i++) if (dateKey(dayStart(i)) === key) return i;
  return null;
};
const parse = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Trips: a list of saved trips and a new-trip button. A trip is a place and a few days of the
 * coming week, with a packing list worked out by the same rules as the daily advice.
 */
export const Trip = ({ saved, update, c, lang, names }: { saved: Saved; update: (p: Partial<Saved>) => void; c: Copy; lang: Lang; names: Namer }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const trips = saved.trips;
  const open = trips.find((t) => t.id === openId) ?? null;
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", o);
  const today = dateKey(dayStart(0));

  const setTrip = (id: string, patch: Partial<TripRec>) => update({ trips: trips.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
  const create = () => {
    const t: TripRec = { id: newId(), place: null, start: null, end: null, checked: [] };
    update({ trips: [t, ...trips] });
    setOpenId(t.id);
    window.scrollTo({ top: 0 });
  };
  const remove = (id: string) => {
    if (!window.confirm(c.tripDeleteConfirm)) return;
    update({ trips: trips.filter((t) => t.id !== id) });
    setOpenId(null);
  };
  const close = () => {
    // A trip nobody filled in isn't worth keeping
    if (open && !open.place) update({ trips: trips.filter((t) => t.id !== open.id) });
    setOpenId(null);
  };

  if (open) return <TripEditor trip={open} onChange={(p) => setTrip(open.id, p)} onBack={close} onDelete={() => remove(open.id)} saved={saved} c={c} lang={lang} names={names} />;

  const short = (k: string) => fmt({ day: "numeric", month: "short" }).format(parse(k));
  const range = (t: TripRec) => (t.start && t.end ? (t.start === t.end ? short(t.start) : `${short(t.start)} – ${short(t.end)}`) : c.tripNoDates);
  const sorted = [...trips].sort((a, b) => {
    const pa = a.end !== null && a.end < today;
    const pb = b.end !== null && b.end < today;
    if (pa !== pb) return pa ? 1 : -1;
    return (a.start ?? "9999").localeCompare(b.start ?? "9999");
  });

  return (
    <section className="mx-auto max-w-xl pb-8 pt-4 sm:pt-8 md:max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[1.9rem] font-bold leading-tight tracking-tight text-ink">{c.tripsTitle}</h1>
        <button
          type="button"
          onClick={create}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[15px] font-semibold text-paper transition hover:bg-ink/90"
        >
          <TbPlus aria-hidden /> {c.tripNew}
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="mt-4 rounded-[20px] bg-card px-5 py-6 text-center shadow-[0_1px_0_rgba(42,31,23,0.06)]">
          <p className="text-[17px] font-semibold text-ink">{c.tripEmptyTitle}</p>
          <p className="mx-auto mt-1 max-w-[32ch] text-[15px] leading-snug text-ink/65">{c.tripIntro}</p>
        </div>
      ) : (
        <ul className="mt-4 overflow-hidden rounded-[20px] bg-card shadow-[0_1px_0_rgba(42,31,23,0.06)]">
          {sorted.map((t, i) => {
            const past = t.end !== null && t.end < today;
            const total = t.pack?.length ?? 0;
            const done = t.pack ? t.pack.filter((p) => t.checked.includes(p.kind)).length : 0;
            return (
              <li key={t.id} className={i ? "border-t border-ink/[0.07]" : ""}>
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(t.id);
                    window.scrollTo({ top: 0 });
                  }}
                  className={`flex min-h-[64px] w-full items-center gap-3 px-4 py-2.5 text-start transition hover:bg-ink/[0.03] ${past ? "opacity-60" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-semibold text-ink">{t.place?.name ?? c.tripUntitled}</span>
                    <span className="block text-[13px] text-ink/60">
                      {range(t)}
                      {past ? ` · ${c.tripPast}` : ""}
                    </span>
                  </span>
                  {total > 0 && (
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold tabular-nums ${done === total ? "bg-[#E3EDDA] text-sprout" : "bg-ink/[0.06] text-ink/70"}`}>
                      {c.packedCount(done, total)}
                    </span>
                  )}
                  <TbChevronLeft aria-hidden className="shrink-0 text-ink/35 ltr:rotate-180" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

const TripEditor = ({
  trip,
  onChange,
  onBack,
  onDelete,
  saved,
  c,
  lang,
  names,
}: {
  trip: TripRec;
  onChange: (p: Partial<TripRec>) => void;
  onBack: () => void;
  onDelete: () => void;
  saved: Saved;
  c: Copy;
  lang: Lang;
  names: Namer;
}) => {
  const start = indexOf(trip.start);
  const end = indexOf(trip.end);
  const range = start !== null && end !== null ? Array.from({ length: end - start + 1 }, (_, i) => start + i) : [];
  const [hours, setHours] = useState<{ hours: MergedHour[]; baseline: number | null } | "loading" | "error" | null>(null);
  const [copied, setCopied] = useState(false);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", o);

  const placeKey = trip.place ? `${trip.place.lat.toFixed(2)},${trip.place.lon.toFixed(2)}|${saved.sourcesOff.join(",")}` : null;
  useEffect(() => {
    if (!trip.place || !placeKey) return setHours(null);
    let stale = false;
    setHours("loading");
    fetchForecast([{ lat: trip.place.lat, lon: trip.place.lon }], saved.sourcesOff)
      .then((r) => {
        const p = r.points[0];
        if (!stale) setHours(p ? { hours: mergePoint(p), baseline: p.baseline } : "error");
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

  const fresh = useMemo(() => packFor(days.map((x) => x.outfit)), [days]);
  // Keep the last list with the trip, so it's still there once the dates pass
  const freshKey = JSON.stringify(fresh);
  useEffect(() => {
    if (fresh.length && freshKey !== JSON.stringify(trip.pack ?? [])) onChange({ pack: fresh });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshKey]);
  const pack = fresh.length ? fresh : trip.pack ?? [];

  const label = (p: PackItem) =>
    p.kind === "socks"
      ? c.packSocks
      : p.kind === "underwear"
        ? c.packUnderwear
        : CLOTHES.has(p.kind)
          ? names.item(p.kind as ItemKind)
          : cap(c.extra[p.kind as keyof Copy["extra"]]);
  const checked = new Set(trip.checked);
  const toggle = (k: string) => onChange({ checked: checked.has(k) ? trip.checked.filter((x) => x !== k) : [...trip.checked, k] });
  const pick = (d: number) => {
    // First tap starts the trip, a later day ends it, an earlier one starts over
    if (start === null || end === null || start !== end || d < start) onChange({ start: dateKey(dayStart(d)), end: dateKey(dayStart(d)) });
    else onChange({ end: dateKey(dayStart(d)) });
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

  const allFeels = days.flatMap((x) => x.day.map((h) => h.feels));
  const rainyDays = days.filter((x) => x.outfit.rain && x.outfit.rain.chance >= 40);
  const maxLayers = Math.max(0, ...days.map((x) => x.outfit.count));
  const doneCount = pack.filter((p) => checked.has(p.kind)).length;

  return (
    <section className="mx-auto max-w-xl pb-8 pt-4 sm:pt-8 md:max-w-2xl">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="-ms-2 inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-[16px] font-medium text-ink/70 hover:text-ink"
        >
          <TbChevronRight aria-hidden className="ltr:rotate-180" /> {c.tripsTitle}
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={c.tripDelete}
          title={c.tripDelete}
          className="grid h-10 w-10 place-items-center rounded-full text-[19px] text-ink/50 transition hover:bg-redonion/10 hover:text-redonion"
        >
          <TbTrash aria-hidden />
        </button>
      </div>

      <div className="mt-1">
        <PlaceSearch value={trip.place?.name ?? ""} lang={lang} c={c} onPick={(p) => onChange({ place: { name: p.name, detail: p.detail, lat: p.lat, lon: p.lon }, pack: undefined })} />
        {trip.place?.detail && <p className="mt-1 px-1 text-[13px] text-ink/55">{trip.place.detail}</p>}
      </div>

      <div className="mt-3 grid grid-cols-7 gap-[5px]">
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
              className={`flex h-[52px] flex-col items-center justify-center rounded-[14px] leading-none transition ${
                edge ? "bg-ink text-paper" : inRange ? "bg-ink/15 text-ink" : "bg-card text-ink shadow-[0_1px_0_rgba(42,31,23,0.06)] hover:bg-white"
              }`}
            >
              <span className={`text-[11px] font-medium ${edge ? "text-paper/75" : "text-ink/55"}`}>{fmt({ weekday: lang === "he" ? "narrow" : "short" }).format(date)}</span>
              <span className="mt-1 text-[18px] font-bold tabular-nums">{date.getDate()}</span>
            </button>
          );
        })}
      </div>
      {range.length === 0 && <p className="mt-2 px-1 text-[13px] text-ink/55">{c.tripWhenHint}</p>}

      {trip.place && range.length > 0 && hours === "loading" && (
        <p className="mt-6 flex items-center gap-2 text-[16px] text-ink/60">
          <TbLoader2 className="animate-spin" aria-hidden /> {c.loading}
        </p>
      )}
      {trip.place && range.length > 0 && hours === "error" && <p className="mt-6 text-[16px] text-ink/70">{c.tripError}</p>}

      {days.length > 0 && (
        <div className="mt-4 rounded-[20px] bg-[#DCE8F4] px-4 py-3.5">
          <p className="text-[18px] font-bold text-ink">{c.tripDays(days.length, trip.place!.name)}</p>
          <p className="mt-0.5 text-[14px] text-[#2C4F73]">
            <span dir="ltr">
              {deg(Math.min(...allFeels), saved.unit)}–{deg(Math.max(...allFeels), saved.unit)}
            </span>
            {" · "}
            {rainyDays.length ? c.tripRainDays(rainyDays.length) : c.dryDay}
            {" · "}
            {c.count(maxLayers)}
          </p>
          <ul className="mt-2.5 flex gap-1.5">
            {days.map(({ d, day }) => {
              const worst = day.reduce((w, h) => (SEVERITY.indexOf(h.sky) > SEVERITY.indexOf(w.sky) ? h : w), day[0]);
              return (
                <li key={d} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl bg-white/50 py-1.5 text-[12px] text-[#2C4F73]">
                  <span className="font-semibold">{fmt({ weekday: lang === "he" ? "narrow" : "short" }).format(dayStart(d))}</span>
                  <SkyIcon sky={worst.sky} t={worst.t} className="text-[17px]" />
                  <span className="tabular-nums" dir="ltr">
                    {deg(Math.max(...day.map((h) => h.feels)), saved.unit)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {days.length > 0 && days.length < range.length && <p className="mt-2 px-1 text-[13px] text-ink/55">{c.tripTooFar}</p>}

      {pack.length > 0 && (
        <>
          <div className="mt-5 flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-bold text-ink">
              {c.tripPack} <span className="text-[14px] font-medium text-ink/55">{c.packedCount(doneCount, pack.length)}</span>
            </h2>
            <div className="flex items-center gap-1">
              {doneCount > 0 && (
                <button
                  type="button"
                  onClick={() => onChange({ checked: [] })}
                  aria-label={c.tripUncheck}
                  title={c.tripUncheck}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink/55 hover:bg-ink/[0.06] hover:text-ink"
                >
                  <TbRotate aria-hidden />
                </button>
              )}
              <button type="button" onClick={copyList} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-ink/70 hover:bg-ink/[0.06] hover:text-ink">
                {copied ? <TbCheck aria-hidden /> : <TbCopy aria-hidden />}
                {copied ? c.tripCopied : c.tripCopy}
              </button>
            </div>
          </div>
          <ul className="mt-2 overflow-hidden rounded-[20px] bg-card shadow-[0_1px_0_rgba(42,31,23,0.06)]">
            {pack.map((p, i) => {
              const on = checked.has(p.kind);
              return (
                <li key={p.kind} className={i ? "border-t border-ink/[0.07]" : ""}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(p.kind)}
                    className="flex min-h-[52px] w-full items-center gap-3 px-3.5 text-start transition hover:bg-ink/[0.03]"
                  >
                    <span className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[7px] transition ${on ? "bg-sprout text-paper" : "border-2 border-ink/25"}`}>
                      {on && <TbCheck aria-hidden size={14} strokeWidth={3} />}
                    </span>
                    <svg viewBox="0 0 100 100" aria-hidden="true" className={`h-9 w-9 shrink-0 ${on ? "opacity-40" : ""}`}>
                      <g>{itemArt(p.kind, saved.style, `trip-${p.kind}`)}</g>
                    </svg>
                    <span className={`min-w-0 flex-1 text-[15px] ${on ? "text-ink/45 line-through" : "text-ink"}`}>{label(p)}</span>
                    {p.count > 1 && (
                      <span className={`shrink-0 text-[14px] font-bold tabular-nums ${on ? "text-ink/40" : "text-ink/70"}`} dir="ltr">
                        ×{p.count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 px-1 text-[13px] text-ink/50">{c.tripPackHint}</p>
        </>
      )}
    </section>
  );
};

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TbCalendarEvent, TbCurrentLocation, TbLoader2, TbPlus, TbRefresh } from "react-icons/tb";
import { AppConfig, ForecastResponse, SourceId } from "../shared/types";
import { Footer } from "./components/Footer";
import { Logo } from "./components/OnionMark";
import { Result } from "./components/Result";
import { Segmented } from "./components/Segmented";
import { StopRow } from "./components/StopRow";
import { MergedHour, mergePoint } from "./lib/aggregate";
import { fetchConfig, fetchForecast, reversePlace, searchPlaces } from "./lib/api";
import { hhmm, readDayEvents } from "./lib/calendar";
import { COPY, deg, SOURCE_NAMES } from "./lib/i18n";
import { Day, dayStart, Feel, loadSaved, newId, save, Saved, sortStops, Stop, stopRange } from "./lib/plan";
import { recommend } from "./lib/recommend";

const MAX_STOPS = 6;
const pointKey = (s: { lat: number; lon: number }) => `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;

type Load = { status: "loading" } | { status: "error" } | { status: "ok"; data: ForecastResponse };

// The page tint follows the day: warm light for a one-layer day, cooler for a coat day
const TINT = ["#FBE6CC", "#F7F1E6", "#EEF0EA", "#E4ECEF"];

export const App = () => {
  const [saved, setSaved] = useState<Saved>(loadSaved);
  const [day, setDay] = useState<Day>("today");
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [busy, setBusy] = useState<"locate" | "calendar" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const reqId = useRef(0);

  const { stops, feel, lang } = saved;
  const c = COPY[lang];
  const update = (patch: Partial<Saved>) => setSaved((s) => ({ ...s, ...patch }));

  useEffect(() => save(saved), [saved]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = c.dir;
  }, [lang, c.dir]);
  useEffect(() => {
    fetchConfig().then(setConfig).catch(() => setConfig({ googleClientId: null, sources: ["open-meteo", "met-norway"] }));
  }, []);

  const points = useMemo(() => {
    const seen = new Map<string, { lat: number; lon: number }>();
    stops.forEach((s) => seen.set(pointKey(s), { lat: s.lat, lon: s.lon }));
    return [...seen.values()];
  }, [stops]);
  const pointsKey = points.map(pointKey).join("|");

  const loadForecast = useCallback(() => {
    const id = ++reqId.current;
    setLoad((l) => (l.status === "ok" ? l : { status: "loading" }));
    fetchForecast(points)
      .then((data) => id === reqId.current && setLoad({ status: "ok", data }))
      .catch(() => id === reqId.current && setLoad({ status: "error" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey]);

  useEffect(() => {
    const timer = setTimeout(loadForecast, 250);
    return () => clearTimeout(timer);
  }, [loadForecast]);

  const merged = useMemo(() => {
    const map = new Map<string, MergedHour[]>();
    if (load.status === "ok") load.data.points.forEach((p) => map.set(pointKey(p), mergePoint(p)));
    return map;
  }, [load]);

  const ordered = useMemo(() => sortStops(stops), [stops]);

  const stopHours = useMemo(
    () =>
      ordered.map((s) => {
        const all = merged.get(pointKey(s));
        if (!all) return { stop: s, hours: null as MergedHour[] | null };
        const [from, to] = stopRange(s, day);
        // An hour counts if any part of it falls inside the stop
        return { stop: s, hours: all.filter((h) => h.t + 3600 > from && h.t < to) };
      }),
    [ordered, merged, day]
  );

  const outfit = useMemo(
    () => recommend(stopHours.filter((x) => x.hours).map((x) => ({ name: x.stop.name, hours: x.hours! })), feel),
    [stopHours, feel]
  );

  const notes = useMemo(() => {
    const list: string[] = [];
    if (load.status !== "ok") return list;
    const down = new Set<SourceId>();
    load.data.points.forEach((p) => p.sources.forEach((s) => !s.ok && down.add(s.id)));
    down.forEach((id) => list.push(c.sourceDown(SOURCE_NAMES[id])));
    if (outfit && outfit.spread >= 3) list.push(c.disagree);
    return list;
  }, [load, outfit, c]);

  const sourceCount = load.status === "ok" ? new Set(load.data.points.flatMap((p) => p.sources.filter((s) => s.ok).map((s) => s.id))).size : 0;

  const changeStop = (s: Stop) => update({ stops: stops.map((x) => (x.id === s.id ? s : x)) });
  const removeStop = (id: string) => stops.length > 1 && update({ stops: stops.filter((x) => x.id !== id) });

  const addStop = () => {
    if (stops.length >= MAX_STOPS) return setMessage(c.maxStops);
    const last = ordered.at(-1)!;
    const from = last.to;
    const [h, m] = from.split(":").map(Number);
    const to = `${String(Math.min(h + 3, 23)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    update({ stops: [...stops, { ...last, id: newId(), from, to: to <= from ? "23:30" : to, fromCalendar: false }] });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setMessage(c.locationDenied);
    setBusy("locate");
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        const place = await reversePlace(lat, lon, lang).catch(() => null);
        const first = ordered[0];
        changeStop({ ...first, name: place?.name || c.useLocation, detail: place?.detail ?? "", lat, lon });
        setBusy(null);
      },
      () => {
        setBusy(null);
        setMessage(c.locationDenied);
      },
      { maximumAge: 10 * 60 * 1000, timeout: 10000 }
    );
  };

  const importCalendar = async () => {
    if (!config?.googleClientId) return setMessage(c.calNotSet);
    setBusy("calendar");
    setMessage(null);
    try {
      const events = await readDayEvents(config.googleClientId, dayStart(day));
      if (!events.length) return setMessage(c.calNone);
      const found: Stop[] = [];
      const missed: string[] = [];
      for (const e of events.slice(0, MAX_STOPS)) {
        const [place] = await searchPlaces(e.location, lang).catch(() => []);
        if (!place) {
          missed.push(e.title);
          continue;
        }
        found.push({
          id: newId(),
          name: e.title,
          detail: place.name,
          lat: place.lat,
          lon: place.lon,
          from: hhmm(e.start),
          to: hhmm(e.end),
          fromCalendar: true,
        });
      }
      if (found.length) {
        // Calendar events replace earlier calendar stops but keep the ones you added by hand
        const manual = stops.filter((s) => !s.fromCalendar);
        update({ stops: [...manual, ...found].slice(0, MAX_STOPS) });
      }
      setMessage([found.length ? c.calAdded(found.length) : c.calNone, missed.length ? c.calSkipped(missed.join(", ")) : ""].filter(Boolean).join(" "));
    } catch {
      setMessage(c.calError);
    } finally {
      setBusy(null);
    }
  };

  const tint = TINT[Math.min((outfit?.count ?? 2) - 1, 3)];

  const button =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-50";

  return (
    <div className="min-h-screen transition-colors duration-700" style={{ backgroundColor: tint }}>
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="hidden text-[15px] text-ink/60 md:inline">{c.tagline}</span>
        </div>
        <button
          type="button"
          onClick={() => update({ lang: lang === "he" ? "en" : "he" })}
          className="min-h-[40px] rounded-full px-3 text-[15px] text-ink/70 underline-offset-4 hover:text-ink hover:underline"
          lang={lang === "he" ? "en" : "he"}
        >
          {c.langSwitch}
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Segmented<Day>
            label={c.dayLabel}
            value={day}
            onChange={setDay}
            options={[
              { value: "today", label: c.today },
              { value: "tomorrow", label: c.tomorrow },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="text-[14px] text-ink/60">{c.feelLabel}</span>
            <Segmented<Feel>
              label={c.feelLabel}
              value={feel}
              onChange={(f) => update({ feel: f })}
              options={(["cold", "normal", "warm"] as Feel[]).map((f) => ({ value: f, label: c.feel[f] }))}
            />
          </div>
        </div>

        <section className="py-8 sm:py-12" aria-live="polite">
          {load.status === "error" && !outfit && (
            <div className="rounded-2xl bg-card p-6 text-[17px] text-ink">
              {c.loadError}{" "}
              <button type="button" onClick={loadForecast} className={`${button} mt-3 bg-ink text-paper`}>
                <TbRefresh aria-hidden /> {c.retry}
              </button>
            </div>
          )}
          {load.status === "loading" && !outfit && (
            <p className="flex items-center gap-2 py-24 text-[18px] text-ink/70">
              <TbLoader2 className="animate-spin" aria-hidden /> {c.loading}
            </p>
          )}
          {load.status === "ok" && !outfit && <p className="py-16 text-[18px] text-ink/70">{c.noHours}</p>}
          {outfit && <Result outfit={outfit} c={c} notes={notes} />}
        </section>

        <section className="pb-12" aria-labelledby="plan-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="plan-title" className="text-[1.75rem] font-bold tracking-tight text-ink">
                {c.planTitle}
              </h2>
              <p className="mt-1 text-[16px] text-ink/65">
                {c.planHint}
                {sourceCount > 0 && outfit && <> {c.sourcesLine(sourceCount, deg(outfit.spread))}.</>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={useMyLocation} disabled={busy !== null} className={`${button} bg-card text-ink shadow-sm hover:bg-white`}>
                {busy === "locate" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCurrentLocation aria-hidden />}
                {busy === "locate" ? c.locating : c.useLocation}
              </button>
              <button type="button" onClick={importCalendar} disabled={busy !== null} className={`${button} bg-card text-ink shadow-sm hover:bg-white`}>
                {busy === "calendar" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCalendarEvent aria-hidden />}
                {busy === "calendar" ? c.importing : c.importCal}
              </button>
            </div>
          </div>

          {message && (
            <p role="status" className="mt-4 rounded-xl bg-card/70 px-4 py-3 text-[15px] text-ink/80">
              {message}
            </p>
          )}

          <ol className="mt-5 space-y-3">
            {stopHours.map(({ stop, hours }) => (
              <StopRow
                key={stop.id}
                stop={stop}
                hours={hours}
                loading={load.status === "loading"}
                c={c}
                lang={lang}
                canRemove={stops.length > 1}
                onChange={changeStop}
                onRemove={() => removeStop(stop.id)}
              />
            ))}
          </ol>

          <button
            type="button"
            onClick={addStop}
            disabled={stops.length >= MAX_STOPS}
            className={`${button} mt-3 border border-dashed border-ink/25 text-ink/75 hover:border-ink/50 hover:text-ink`}
          >
            <TbPlus aria-hidden /> {c.addStop}
          </button>
        </section>
      </main>

      <Footer c={c} enabled={config?.sources ?? []} />
    </div>
  );
};

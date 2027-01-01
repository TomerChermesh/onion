import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  TbCalendarEvent,
  TbCurrentLocation,
  TbLoader2,
  TbPlus,
  TbRefresh,
  TbChevronRight,
} from "react-icons/tb";
import { AppConfig, ForecastResponse, SourceId } from "../shared/types";
import { DayStrip, dayTitle } from "./components/Controls";
import { Routine } from "./components/Routine";
import { Answer } from "./components/Answer";
import { Now, nowSummary } from "./components/Now";
import { ShareButton } from "./components/ShareButton";
import { PlaceSearch } from "./components/PlaceSearch";
import { FeltButton, FeltSheet, pendingFelt } from "./components/FeelCheck";
import type { ShareCard } from "./lib/shareCard";
import type { SectionKey } from "./components/Settings";
import { Trip } from "./components/Trip";
import { DayTimeline } from "./components/DayTimeline";
import { Feedback } from "./components/Feedback";
import { Footer } from "./components/Footer";
import { InstallCard } from "./components/Install";
import { GarmentDefs } from "./components/Garments";
import { How } from "./components/How";
import { Logo } from "./components/OnionMark";
import { OutfitArt, PlanArt, SettingsArt, TripArt } from "./components/TabIcons";
import { Onboarding } from "./components/Onboarding";
import { Settings } from "./components/Settings";
import { StopRow } from "./components/StopRow";
import { MergedHour, mergePoint } from "./lib/aggregate";
import { fetchConfig, fetchForecast, reversePlace, searchPlaces } from "./lib/api";
import { disconnectCalendar, hhmm, readDayEvents } from "./lib/calendar";
import { exposuresFor } from "./lib/exposure";
import { currentSubscription, syncReminder } from "./lib/reminder";
import { COPY, deg, degDiff, SOURCE_NAMES } from "./lib/i18n";
import {
  clearSaved,
  Day,
  dayStart,
  defaultStops,
  freshSaved,
  loadSaved,
  newId,
  basePlanFor,
  eventsFor,
  mapPlans,
  Place,
  planFor,
  Scope,
  withPlan,
  dateKey,
  learnedTune,
  save,
  Saved,
  sortStops,
  Stop,
  stopRange,
  Tab,
} from "./lib/plan";
import { localAdjust, recommend } from "./lib/recommend";
import { namer, shoeKind, STYLE_COPY } from "./lib/styles";

const MAX_STOPS = 6;
const pointKey = (s: { lat: number; lon: number }) => `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
const samePlace = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => pointKey(a) === pointKey(b);

type Load = { status: "loading" } | { status: "error" } | { status: "ok"; data: ForecastResponse };

// The page tint follows the day: warm light for a one-layer day, cooler for a coat day
const TINT = ["#FBE6CC", "#F7F1E6", "#EEF0EA", "#E4ECEF"];

const TABS: Tab[] = ["outfit", "plan", "trip", "how", "settings"];
const tabFromHash = (): Tab => {
  const h = window.location.hash.slice(1) as Tab;
  return TABS.includes(h) ? h : "outfit";
};

export const App = () => {
  const [saved, setSaved] = useState<Saved>(loadSaved);
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [day, setDay] = useState<Day>(0);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [busy, setBusy] = useState<"locate" | "calendar" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const reqId = useRef(0);

  const { feel, lang, unit } = saved;
  // The day as it really is (a one-off wins over the routine), and what the plan screen edits
  const stops = useMemo(() => planFor(saved, day), [saved, day]);
  const hasOneOff = !!saved.dated[dateKey(dayStart(day))];
  const [scopePick, setScopePick] = useState<Scope | null>(null);
  useEffect(() => setScopePick(null), [day]);
  const scope: Scope = scopePick ?? (hasOneOff ? "date" : "week");
  const editing = useMemo(
    () => (scope === "week" ? saved.week[dayStart(day).getDay()] ?? [] : basePlanFor(saved, day)),
    [scope, saved, day],
  );
  // That date's calendar events: shown in the plan, take over their hours, never part of the routine
  const dayEvents = useMemo(() => eventsFor(saved, day), [saved, day]);
  const setStops = (next: Stop[]) => setSaved((s) => withPlan(s, day, next, scope));
  const c = COPY[lang];
  const names = useMemo(() => namer(lang, saved.style), [lang, saved.style]);
  const update = useCallback((patch: Partial<Saved>) => setSaved((s) => ({ ...s, ...patch })), []);

  useEffect(() => save(saved), [saved]);
  // With the morning reminder on, the server's copy of the plan follows every change (a moment later)
  const reminderOn = saved.reminder.on && !!config?.push && config.push !== "mock";
  const { week, dated, events, modes, sourcesOff, localClimate, style, reminder, felt } = saved;
  useEffect(() => {
    if (!reminderOn) return;
    const timer = setTimeout(async () => {
      const sub = await currentSubscription().catch(() => null);
      if (sub) syncReminder(sub, saved, saved.reminder).catch(() => undefined);
    }, 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminderOn, week, dated, events, modes, feel, lang, unit, style, sourcesOff, localClimate, reminder, felt]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = c.dir;
  }, [lang, c.dir]);
  useEffect(() => {
    fetchConfig()
      .then(setConfig)
      .catch(() => setConfig({ googleClientId: null, sources: ["open-meteo", "met-norway"], feedback: false, push: null }));
  }, []);

  const [settingsOpen, setSettingsOpen] = useState<SectionKey | null>(null);
  const [openStop, setOpenStop] = useState<string | null>(null);
  const go = (t: Tab) => {
    setTab(t);
    setSettingsOpen(null);
    setMessage(null);
    window.history.replaceState(null, "", t === "outfit" ? window.location.pathname : `#${t}`);
    window.scrollTo({ top: 0 });
  };
  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // ----- Forecast -----

  const points = useMemo(() => {
    const seen = new Map<string, { lat: number; lon: number }>();
    [...stops, ...editing].forEach((s) => seen.set(pointKey(s), { lat: s.lat, lon: s.lon }));
    return [...seen.values()];
  }, [stops, editing]);
  const pointsKey = points.map(pointKey).join("|") + `|off:${saved.sourcesOff.join(",")}`;

  const loadForecast = useCallback(() => {
    if (!points.length) return;
    const id = ++reqId.current;
    setLoad((l) => (l.status === "ok" ? l : { status: "loading" }));
    fetchForecast(points, saved.sourcesOff)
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

  const ordered = useMemo(() => sortStops([...editing, ...dayEvents]), [editing, dayEvents]);

  const stopHours = useMemo(
    () =>
      ordered.map((s) => {
        const all = merged.get(pointKey(s));
        if (!all) return { stop: s, hours: null as MergedHour[] | null };
        const [from, to] = stopRange(s, day);
        // An hour counts if any part of it falls inside the stop
        return { stop: s, hours: all.filter((h) => h.t + 3600 > from && h.t < to) };
      }),
    [ordered, merged, day],
  );
  // The forecast for each stretch of the day, at the place you'll be
  // The clock, to the quarter hour, so today's advice keeps up as the day goes by
  const [clock, setClock] = useState(() => Math.floor(Date.now() / 900000));
  useEffect(() => {
    const tick = () => setClock(Math.floor(Date.now() / 900000));
    const id = setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const withHours = useMemo(() => {
    const all = exposuresFor(stops, (s) => merged.get(pointKey(s)), dayStart(day).getTime() / 1000);
    if (day !== 0) return all;
    // Today counts only what's still ahead: no sunglasses for an evening that's already dark.
    // Once the plan is over, the last hour of it stands in for the rest of the night.
    const now = (clock * 900000) / 1000;
    const ahead = all.map((e) => ({ ...e, hours: e.hours.filter((h) => h.t + 3600 > now) })).filter((e) => e.hours.length);
    if (ahead.length) return ahead;
    const last = all.at(-1);
    return last ? [{ ...last, hours: last.hours.slice(-1) }] : all;
  }, [stops, merged, day, clock]);

  // What people at these places are used to, from the past week there
  const baseline = useMemo(() => {
    if (load.status !== "ok") return null;
    const values = load.data.points.map((p) => p.baseline).filter((b): b is number => b != null);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  }, [load]);
  const local = saved.localClimate ? localAdjust(baseline) : 0;
  const climateNote =
    saved.localClimate && baseline != null && Math.abs(local) >= 0.5
      ? // Isolate the signed number so it doesn't flip around in Hebrew text
        c.climateNote(deg(baseline, unit), `\u2066${local > 0 ? "+" : "−"}${degDiff(Math.abs(local), unit)}\u2069`, local > 0)
      : null;
  // What the thermometer answers have taught, on top of the local climate
  const climate = local + learnedTune(saved);

  const outfit = useMemo(() => recommend(withHours, feel, climate, saved.modes), [withHours, feel, climate, saved.modes]);

  // Remember today's advice so tomorrow can ask how it felt: the warmest advice of the day, since
  // later in the day only what's left counts and the advice gets lighter
  useEffect(() => {
    if (day !== 0 || !outfit) return;
    const key = dateKey(dayStart(0));
    const layers = outfit.layers.length + 1;
    const kind = outfit.layers.at(-1) ?? outfit.top;
    const had = saved.worn[key];
    if (!had || layers > had.layers) setSaved((s) => ({ ...s, worn: { ...s.worn, [key]: { kind, layers } } }));
  }, [day, outfit, saved.worn]);
  // The date the question is open for; kept while the thank-you shows, after the answer is saved
  const [feltFor, setFeltFor] = useState<string | null>(null);
  // The location search opened from the forecast line
  const [placeOpen, setPlaceOpen] = useState(false);
  const feltDate = pendingFelt(saved);
  const closeFelt = useCallback(() => setFeltFor(null), []);
  // The place the forecast at the top is for: where you are now today (else your first stop)
  const nowHours = useMemo(() => {
    const list = sortStops(stops);
    if (!list.length) return null;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const toMin = (x: string) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3, 5));
    const here = (day === 0 && list.find((s) => toMin(s.from) <= mins && mins < toMin(s.to))) || list[0];
    const hours = merged.get(pointKey(here));
    return hours?.length ? { hours, place: here.name } : null;
  }, [stops, merged, day]);

  /** What the share picture shows: the forecast line and the outfit board, without the rest */
  const shareCard = (): ShareCard | null => {
    if (!outfit || !nowHours) return null;
    const sum = nowSummary(day, nowHours.hours, nowHours.place, c, lang);
    if (!sum) return null;
    return {
      dir: c.dir,
      place: nowHours.place,
      when: day === 0 ? `${nowHours.place} · ${new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", { weekday: "long", day: "numeric", month: "short" }).format(dayStart(0))}` : `${nowHours.place} · ${sum.when}`,
      temp: deg(sum.current ? sum.current.temp : sum.hi, unit),
      sky: sum.shown.sky,
      skyName: c.skyNames[sum.shown.sky],
      iconT: sum.iconT,
      hi: deg(sum.hi, unit),
      lo: deg(sum.lo, unit),
      headline: c.layerCount(outfit.layers.length + 1),
      items: [...[...outfit.layers].reverse(), outfit.top, outfit.bottom, shoeKind(outfit.shoes, outfit.wetShoes), ...outfit.extras],
      style: saved.style,
      tagline: c.shareTagline,
    };
  };

  const notes = useMemo(() => {
    const list: string[] = [];
    if (load.status !== "ok") return list;
    const down = new Set<SourceId>();
    load.data.points.forEach((p) => p.sources.forEach((s) => !s.ok && down.add(s.id)));
    down.forEach((id) => list.push(c.sourceDown(SOURCE_NAMES[id])));
    // Disagreement and the local tuning are explained on "How it works"; here only what's missing
    return list;
  }, [load, c]);

  const sourceCount =
    load.status === "ok" ? new Set(load.data.points.flatMap((p) => p.sources.filter((s) => s.ok).map((s) => s.id))).size : 0;

  // ----- Plan edits -----

  const changeStop = (s: Stop) => setStops(editing.map((x) => (x.id === s.id ? s : x)));
  const removeStop = (id: string) => editing.length > 1 && setStops(editing.filter((x) => x.id !== id));
  /** A calendar event only leaves that date; the routine around it is untouched */
  const removeEvent = (id: string) => {
    const key = dateKey(dayStart(day));
    setSaved((s) => {
      const left = (s.events[key] ?? []).filter((x) => x.id !== id);
      const events = { ...s.events, [key]: left };
      if (!left.length) delete events[key];
      return { ...s, events };
    });
  };

  const addStop = () => {
    if (editing.length >= MAX_STOPS) return setMessage(c.maxStops);
    const last = sortStops(editing).at(-1);
    if (!last) return;
    const from = last.to;
    const [h, m] = from.split(":").map(Number);
    const to = `${String(Math.min(h + 3, 23)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const place = saved.home ?? last;
    const added = newId();
    setOpenStop(added);
    setStops([
        ...editing,
        { id: added, name: place.name, detail: place.detail, lat: place.lat, lon: place.lon, from, to: to <= from ? "23:30" : to },
    ]);
  };

  /** A new default place also moves the stops that were still sitting at the old one */
  const setHome = useCallback(
    (home: Place) =>
      setSaved((s) => {
        // The first place ever picked becomes every day; later, stops still at the old default move with it
        const moved = s.week.some((d) => d.length)
          ? mapPlans(s, (list) => list.map((x) => (!x.fromCalendar && s.home && samePlace(x, s.home) ? { ...x, ...home } : x)))
          : { ...s, week: Array.from({ length: 7 }, () => defaultStops(home)) };
        return { ...moved, home };
      }),
    [],
  );

  const geolocate = useCallback(
    (onPlace: (p: Place) => void, quiet = false) => {
      if (!navigator.geolocation) return !quiet && setMessage(c.locationDenied);
      setBusy("locate");
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lon } = pos.coords;
          const place = await reversePlace(lat, lon, lang).catch(() => null);
          onPlace({ name: place?.name || c.useLocation, detail: place?.detail ?? "", lat, lon });
          setBusy(null);
        },
        () => {
          setBusy(null);
          if (!quiet) setMessage(c.locationDenied);
        },
        { maximumAge: 10 * 60 * 1000, timeout: 10000 },
      );
    },
    [c, lang],
  );

  /** Move the first stop you added by hand to where you are */
  const locateFirstStop = useCallback(
    (quiet = false) =>
      geolocate((p) => {
        setSaved((s) =>
          mapPlans(s, (list) => {
            const first = sortStops(list).find((x) => !x.fromCalendar);
            return first ? list.map((x) => (x.id === first.id ? { ...x, ...p } : x)) : list;
          }),
        );
      }, quiet),
    [geolocate],
  );

  // First run asks for the location right away; "Start from my location each time" does it on every load
  const autoLocated = useRef(false);
  useEffect(() => {
    if (autoLocated.current) return;
    if (!saved.home && !stops.length) {
      autoLocated.current = true;
      geolocate(setHome);
    } else if (saved.autoLocate) {
      autoLocated.current = true;
      locateFirstStop(true);
    }
  }, [saved.autoLocate, saved.home, stops.length, geolocate, setHome, locateFirstStop]);

  const needsPlace = stops.length === 0;

  const importCalendar = async () => {
    if (!config?.googleClientId) return setMessage(c.calNotSet);
    setBusy("calendar");
    setMessage(null);
    try {
      const events = await readDayEvents(config.googleClientId, dayStart(day));
      update({ calendarLinked: true });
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
        // A new import replaces that date's earlier events. They stay out of the routine and the
        // date's own plan, and only take over their hours.
        const key = dateKey(dayStart(day));
        setSaved((s) => ({ ...s, events: { ...s.events, [key]: found } }));
      }
      setMessage(
        [found.length ? c.calAdded(found.length) : c.calNone, missed.length ? c.calSkipped(missed.join(", ")) : ""]
          .filter(Boolean)
          .join(" "),
      );
    } catch {
      setMessage(c.calError);
    } finally {
      setBusy(null);
    }
  };

  const tint = TINT[Math.min((outfit?.count ?? 2) - 1, 3)];

  const button =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-medium transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-50";

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "outfit", label: c.tabs.outfit, icon: <OutfitArt /> },
    { id: "plan", label: c.tabs.plan, icon: <PlanArt /> },
    { id: "trip", label: c.tabs.trip, icon: <TripArt /> },
    { id: "settings", label: c.tabs.settings, icon: <SettingsArt /> },
  ];

  const messageBox = message && (
    <p role="status" className="mt-4 rounded-xl bg-card/80 px-4 py-3 text-[15px] text-ink/80">
      {message}
    </p>
  );

  return (
    <div
      className="min-h-screen pb-[calc(6.5rem+env(safe-area-inset-bottom))] transition-colors duration-700 md:pb-0"
      style={{ backgroundColor: tab === "settings" ? "#F2EDE3" : tint }}
    >
      <GarmentDefs />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-3 sm:px-8 sm:pt-7">
        <button
          type="button"
          onClick={() => go("outfit")}
          className="flex items-center gap-4 rounded-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper"
          aria-label="Onion"
        >
          <span className="md:hidden">
            <Logo compact />
          </span>
          <span className="hidden md:inline">
            <Logo />
          </span>
          <span className="hidden text-[15px] text-ink/60 xl:inline">{c.tagline}</span>
        </button>
        <div className="flex items-center gap-2">
        {tab === "outfit" && feltDate && <FeltButton onClick={() => setFeltFor(feltDate)} c={c} />}
        {tab === "outfit" && outfit && nowHours && <ShareButton card={shareCard} c={c} />}
        <nav aria-label="Onion" className="hidden rounded-full bg-ink/6 p-1 md:flex">
          {navItems.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              aria-current={tab === n.id ? "page" : undefined}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-3 text-[15px] font-medium transition lg:px-4 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper ${
                tab === n.id ? "bg-card text-ink shadow-xs" : "text-ink/60 hover:text-ink"
              }`}
            >
              <span className={`text-[22px] transition ${tab === n.id ? "" : "opacity-70 saturate-[.4]"}`}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>
        </div>
      </header>
      {placeOpen && (
        <PlaceSearch
          startOpen
          value=""
          lang={lang}
          c={c}
          near={saved.home}
          onPick={setHome}
          onLocate={() => geolocate(setHome)}
          onClose={() => setPlaceOpen(false)}
        />
      )}
      {feltFor && saved.worn[feltFor] && (
        <FeltSheet
          worn={saved.worn[feltFor]}
          style={saved.style}
          c={c}
          onAnswer={(f) => setSaved((s) => ({ ...s, felt: { ...s.felt, [feltFor]: f } }))}
          onLater={() => {
            setSaved((s) => ({ ...s, feltSkip: dateKey(dayStart(0)) }));
            setFeltFor(null);
          }}
          onClose={closeFelt}
        />
      )}

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {(tab === "outfit" || tab === "plan") && needsPlace && (
          <Onboarding c={c} lang={lang} busy={busy === "locate"} message={message} onLocate={() => geolocate(setHome)} onPick={setHome} />
        )}

        {tab === "outfit" && !needsPlace && (
          <div className="mx-auto max-w-xl pb-6 md:max-w-2xl">
            <div className="mt-2.5 sm:mt-6">
              <DayStrip value={day} onChange={setDay} c={c} lang={lang} />
            </div>

            {nowHours && (
              <div className="pt-5">
                <Now day={day} hours={nowHours.hours} place={nowHours.place} unit={unit} c={c} lang={lang} onPlace={() => setPlaceOpen(true)} />
              </div>
            )}

            <section className="pt-5" aria-live="polite">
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
              {outfit && (
                <Answer
                  dayTitle={dayTitle(day, lang, c)}
                  places={new Set(stops.map((s) => s.name)).size}
                  outfit={outfit}
                  c={c}
                  notes={notes}
                  unit={unit}
                  style={saved.style}
                  names={names}
                  styleName={STYLE_COPY[lang][saved.style].name}
                  onChangeStyle={() => {
                    go("settings");
                    setSettingsOpen("style");
                  }}
                />
              )}
            </section>

            {outfit && (
              <DayTimeline stops={withHours} day={day} feel={feel} climate={climate} modes={saved.modes} style={saved.style} unit={unit} c={c} names={names} />
            )}

            <div className="pt-6">
              <InstallCard c={c} />
            </div>
          </div>
        )}

        {tab === "plan" && !needsPlace && (
          <section className="mx-auto max-w-xl pb-8 pt-4 sm:pt-8 md:max-w-2xl" aria-labelledby="plan-title">
            <div className="flex items-center justify-between gap-3">
              <h1 id="plan-title" className="text-[1.9rem] font-bold leading-tight tracking-tight text-ink">
                {c.planTitle}
              </h1>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => locateFirstStop()}
                  disabled={busy !== null}
                  aria-label={c.useLocation}
                  title={c.useLocation}
                  className="grid h-10 w-10 place-items-center rounded-full bg-card text-[18px] text-ink shadow-xs hover:bg-white disabled:opacity-50"
                >
                  {busy === "locate" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCurrentLocation aria-hidden />}
                </button>
                <button
                  type="button"
                  onClick={importCalendar}
                  disabled={busy !== null}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card px-3.5 text-[14px] font-semibold text-ink shadow-xs hover:bg-white disabled:opacity-50"
                >
                  {busy === "calendar" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCalendarEvent aria-hidden />}
                  {busy === "calendar" ? c.importing : c.fromCalShort}
                </button>
              </div>
            </div>
            <div className="mt-3">
              <DayStrip value={day} onChange={setDay} c={c} lang={lang} />
            </div>
            <Routine
              day={day}
              scope={scope}
              onScope={setScopePick}
              hasOneOff={hasOneOff}
              onBackToRoutine={() => {
                const key = dateKey(dayStart(day));
                setSaved((x) => ({ ...x, dated: Object.fromEntries(Object.entries(x.dated).filter(([k]) => k !== key)) }));
                setScopePick("week");
              }}
              onCopy={(days) => {
                const from = saved.week[dayStart(day).getDay()] ?? [];
                setSaved((x) => ({ ...x, week: x.week.map((w, i) => (days.includes(i) ? from.map((st) => ({ ...st, id: newId() })) : w)) }));
                setMessage(c.copied(days.length));
              }}
              c={c}
              lang={lang}
            />

            {messageBox}

            <ol className="mt-3 space-y-2">
              {stopHours.map(({ stop, hours }) => (
                <StopRow
                  key={stop.id}
                  stop={stop}
                  hours={hours}
                  loading={load.status === "loading"}
                  c={c}
                  lang={lang}
                  unit={unit}
                  canRemove={!!stop.fromCalendar || editing.length > 1}
                  open={openStop === stop.id}
                  onToggle={() => setOpenStop((o) => (o === stop.id ? null : stop.id))}
                  onChange={changeStop}
                  onRemove={() => (stop.fromCalendar ? removeEvent(stop.id) : removeStop(stop.id))}
                />
              ))}
            </ol>

            <button
              type="button"
              onClick={addStop}
              disabled={editing.length >= MAX_STOPS}
              className="mt-2 flex h-12 w-full items-center justify-center gap-1.5 rounded-[18px] border-[1.5px] border-dashed border-ink/25 text-[15px] font-semibold text-ink/75 transition hover:border-ink/50 hover:text-ink disabled:opacity-40"
            >
              <TbPlus aria-hidden /> {c.addStop}
            </button>
            {sourceCount > 0 && outfit && (
              <p className="mt-4 text-center text-[13px] text-ink/50">{c.sourcesLine(sourceCount, degDiff(outfit.spread, unit))}</p>
            )}
          </section>
        )}

        {tab === "trip" && <Trip saved={saved} update={update} c={c} lang={lang} names={names} />}

        {tab === "how" && (
          <>
            <div className="mx-auto max-w-3xl pt-4">
              <button
                type="button"
                onClick={() => go("settings")}
                className="-ms-2 inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-[16px] font-medium text-ink/70 hover:text-ink"
              >
                <TbChevronRight aria-hidden className="ltr:rotate-180" /> {c.settingsTitle}
              </button>
            </div>
            <How c={c} enabled={config?.sources ?? []} off={saved.sourcesOff} unit={unit} climateNote={climateNote} names={names} />
            {config?.feedback && (
              <div className="mx-auto max-w-3xl">
                <Feedback c={c} lang={lang} context="how" />
              </div>
            )}
          </>
        )}

        {tab === "settings" && (
          <>
            <Settings
              saved={saved}
              c={c}
              update={update}
              setHome={setHome}
              locate={() => geolocate(setHome)}
              busy={busy}
              calendarReady={!!config?.googleClientId}
              vapidKey={config?.push ?? null}
              available={config?.sources ?? []}
              onConnectCalendar={importCalendar}
              onDisconnectCalendar={() => {
                disconnectCalendar();
                update({ calendarLinked: false });
                setMessage(c.calDisconnected);
              }}
              onClear={() => {
                clearSaved();
                setSaved(freshSaved());
              }}
              open={settingsOpen}
              onOpen={(k) => {
                setSettingsOpen(k);
                window.scrollTo({ top: 0 });
              }}
              onHow={() => go("how")}
              onRate={() => {
                go("how");
                requestAnimationFrame(() => document.getElementById("fb-how")?.scrollIntoView({ behavior: "smooth", block: "center" }));
              }}
            />
            <div className="mx-auto max-w-3xl pb-12">{messageBox}</div>
          </>
        )}
      </main>

      {/* On a phone the footer lives in Settings only, so the other screens fit without scrolling */}
      <div className={tab === "settings" ? "" : "hidden md:block"}>
        <Footer c={c} />
      </div>

      {/* Phone tab bar: floats clear of the screen edges and the home indicator, within thumb reach */}
      <nav
        aria-label="Onion"
        className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex rounded-[26px] border border-ink/10 bg-paper/90 px-1.5 py-1 shadow-[0_10px_30px_-12px_rgba(42,31,23,0.45)] backdrop-blur-sm md:hidden"
      >
        {navItems.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => go(n.id)}
            aria-current={tab === n.id ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5 text-[12px] font-medium leading-tight transition-colors ${tab === n.id ? "text-ink" : "text-ink/55"}`}
          >
            <span
              className={`grid h-8 w-12 place-items-center rounded-full text-[26px] transition-colors ${tab === n.id ? "bg-peel/35" : ""}`}
            >
              <span
                className={`transition duration-300 motion-reduce:transition-none ${tab === n.id ? "scale-110" : "opacity-70 saturate-[.4]"}`}
              >
                {n.icon}
              </span>
            </span>
            {n.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

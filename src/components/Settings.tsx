import { useEffect, useState } from "react";
import { TbBell, TbCalendarEvent, TbCheck, TbChevronLeft, TbChevronRight, TbCurrentLocation, TbHanger, TbLoader2, TbRefresh, TbTemperature, TbTrashX } from "react-icons/tb";
import { STYLE_COPY } from "../lib/styles";
import { Mode } from "../lib/plan";
import { MODE_ICONS } from "./ModePicker";

const ModeIcon = ({ mode }: { mode: Mode }) => {
  const Icon = MODE_ICONS[mode];
  return <Icon aria-hidden />;
};
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
import { ALL_SOURCES, REGIONAL_SOURCES, SourceId } from "../../shared/types";
import { Copy, SOURCE_LINKS, SOURCE_NAMES } from "../lib/i18n";
import { Lang, Place, Saved, Unit } from "../lib/plan";
import { Choice, Toggle } from "./Choice";
import { ModePicker } from "./ModePicker";
import { ReminderCard } from "./Reminder";
import { About } from "./Footer";
import { FeelDial } from "./Controls";
import { PlaceSearch } from "./PlaceSearch";
import { IosSteps, useInstall } from "./Install";
import { StylePicker } from "./StylePicker";

export type SectionKey = "reminder" | "feel" | "mode" | "style" | "place" | "sources" | "units" | "calendar" | "install" | "data" | "about";

type GeoState = "granted" | "denied" | "prompt" | "unsupported";

const Row = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
    <div className="min-w-0 max-w-[46ch]">
      <div className="text-[17px] font-medium text-ink">{title}</div>
      {hint && <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{hint}</p>}
    </div>
    {children}
  </div>
);


export const Settings = ({
  saved,
  c,
  update,
  setHome,
  locate,
  busy,
  calendarReady,
  vapidKey,
  available,
  onConnectCalendar,
  onDisconnectCalendar,
  onClear,
  open,
  onOpen,
  onHow,
  onRate,
}: {
  saved: Saved;
  c: Copy;
  update: (p: Partial<Saved>) => void;
  setHome: (p: Place) => void;
  locate: () => void;
  busy: "locate" | "calendar" | null;
  calendarReady: boolean;
  vapidKey: string | null;
  available: SourceId[];
  onConnectCalendar: () => void;
  onDisconnectCalendar: () => void;
  onClear: () => void;
  open: SectionKey | null;
  onOpen: (k: SectionKey | null) => void;
  onHow: () => void;
  onRate: () => void;
}) => {
  const [geo, setGeo] = useState<GeoState>("prompt");
  const install = useInstall();
  const [iosSteps, setIosSteps] = useState(false);
  const button =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-medium transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-50";

  useEffect(() => {
    if (!navigator.geolocation) return setGeo("unsupported");
    let status: PermissionStatus | null = null;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((s) => {
        status = s;
        setGeo(s.state as GeoState);
        s.onchange = () => setGeo(s.state as GeoState);
      })
      .catch(() => undefined);
    return () => {
      if (status) status.onchange = null;
    };
  }, [busy]);

  const r = saved.reminder;
  const dayShort = (i: number) =>
    new Intl.DateTimeFormat(saved.lang === "he" ? "he-IL" : "en-US", { weekday: "short" }).format(new Date(2024, 0, 7 + i)).replace("יום ", "");
  const reminderValue = !r.on ? c.off : r.days.length === 7 ? r.at : `${c.and(r.days.map(dayShort))} · ${r.at}`;
  const activeSources = available.filter((id) => !saved.sourcesOff.includes(id)).length;
  const sections: Record<SectionKey, { title: string; value?: string; icon?: React.ReactNode; tint?: string; body: React.ReactNode }> = {
    reminder: { title: c.reminderTitle, value: reminderValue, icon: <TbBell aria-hidden />, tint: "bg-[#F7E0C8] text-[#A8611F]", body: (
        <ReminderCard saved={saved} update={update} vapidKey={vapidKey} c={c} />
    ) },
    feel: { title: c.feelTitle, value: c.feel[saved.feel], icon: <TbTemperature aria-hidden />, tint: "bg-[#DCE8F4] text-[#2C4F73]", body: (
        <div className="pb-6">
          <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.feelHint}</p>
          <div className="mt-4">
            <FeelDial value={saved.feel} onChange={(f) => update({ feel: f })} c={c} unit={saved.unit} />
          </div>
        </div>
    ) },
    mode: { title: c.modeTitle, value: cap(c.and(saved.modes.map((m) => c.modeNames[m]))), icon: <ModeIcon mode={saved.modes[0] ?? "walk"} />, tint: "bg-ink/[0.07] text-ink/75", body: (
        <div className="pb-6">
          <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.modeHint}</p>
          <div className="mt-4">
            <ModePicker value={saved.modes} onChange={(modes) => update({ modes })} c={c} />
          </div>
        </div>
    ) },
    style: { title: c.styleTitle, value: STYLE_COPY[saved.lang][saved.style].name, icon: <TbHanger aria-hidden />, tint: "bg-[#E3EDDA] text-sprout", body: (
      <>
        <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.styleHint}</p>
        <StylePicker value={saved.style} lang={saved.lang} label={c.styleTitle} onChange={(style) => update({ style })} />
      </>
    ) },
    place: { title: c.locationTitle, value: saved.home?.name, body: (
      <>
        <div className="py-5">
          <div className="text-[17px] font-medium text-ink">{c.homeLabel}</div>
          <p className="mt-0.5 text-[15px] text-ink/60">{c.homeHint}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PlaceSearch value={saved.home?.name ?? ""} lang={saved.lang} c={c} onPick={setHome} />
            <button
              type="button"
              onClick={locate}
              disabled={busy !== null || geo === "unsupported"}
              className={`${button} bg-ink text-paper hover:bg-ink/90`}
            >
              {busy === "locate" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCurrentLocation aria-hidden />}
              {busy === "locate" ? c.locating : c.useLocation}
            </button>
          </div>
          {saved.home?.detail && <p className="mt-2 text-[14px] text-ink/55">{saved.home.detail}</p>}
          <p className={`mt-3 text-[14px] ${geo === "denied" ? "text-redonion" : "text-ink/60"}`}>{c.geo[geo]}</p>
        </div>
        <Row title={c.autoLocate} hint={c.autoLocateHint}>
          <Toggle label={c.autoLocate} checked={saved.autoLocate} onChange={(autoLocate) => update({ autoLocate })} />
        </Row>
        <Row title={c.localClimate} hint={c.localClimateHint}>
          <Toggle label={c.localClimate} checked={saved.localClimate} onChange={(localClimate) => update({ localClimate })} />
        </Row>
      </>
    ) },
    sources: { title: c.sourcesTitle, value: c.activeCount(activeSources), body: (
      <>
        <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.sourcesHint}</p>
        <div className="divide-y divide-ink/10">
          {ALL_SOURCES.filter((id) => available.includes(id)).map((id) => {
            const on = !saved.sourcesOff.includes(id);
            // Regional sources can't be the only one left, since they're silent elsewhere
            const usable = available.filter((x) => !REGIONAL_SOURCES.includes(x));
            const onUsable = usable.filter((x) => !saved.sourcesOff.includes(x));
            const last = on && !REGIONAL_SOURCES.includes(id) && onUsable.length <= 1;
            const hint = last ? c.sourceLastOne : REGIONAL_SOURCES.includes(id) ? c.sourceUsOnly : undefined;
            return (
              <div key={id} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <a
                    href={SOURCE_LINKS[id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[17px] font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
                  >
                    {SOURCE_NAMES[id]}
                  </a>
                  {hint && <p className="mt-0.5 text-[14px] leading-snug text-ink/55">{hint}</p>}
                </div>
                <Toggle
                  label={SOURCE_NAMES[id]}
                  checked={on}
                  disabled={last}
                  onChange={(v) =>
                    update({ sourcesOff: v ? saved.sourcesOff.filter((x) => x !== id) : [...saved.sourcesOff, id] })
                  }
                />
              </div>
            );
          })}
        </div>
        <div className="pb-2" />
      </>
    ) },
    units: { title: `${c.unitsLabel} · ${c.langLabel}`, value: `${saved.unit === "c" ? "°C" : "°F"} · ${saved.lang === "he" ? "עברית" : "English"}`, body: (
      <>
        <Row title={c.unitsLabel}>
          <Choice<Unit>
            label={c.unitsLabel}
            value={saved.unit}
            onChange={(unit) => update({ unit })}
            options={[
              { value: "c", label: "°C", dir: "ltr" },
              { value: "f", label: "°F", dir: "ltr" },
            ]}
          />
        </Row>
        <Row title={c.langLabel}>
          <Choice<Lang>
            label={c.langLabel}
            value={saved.lang}
            onChange={(lang) => update({ lang })}
            options={[
              { value: "he", label: "עב", lang: "he" },
              { value: "en", label: "EN", lang: "en" },
            ]}
          />
        </Row>
      </>
    ) },
    calendar: { title: c.calTitle, value: saved.calendarLinked ? c.calConnected : undefined, body: (
      <>
        <Row title={saved.calendarLinked ? c.calConnected : c.calNotConnected} hint={calendarReady ? c.calHow : c.calNotSet}>
          <div className="flex flex-wrap gap-2">
            {saved.calendarLinked ? (
              <>
                <button
                  type="button"
                  onClick={onConnectCalendar}
                  disabled={busy !== null || !calendarReady}
                  className={`${button} bg-ink text-paper hover:bg-ink/90`}
                >
                  {busy === "calendar" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbRefresh aria-hidden />}
                  {busy === "calendar" ? c.importing : c.calSync}
                </button>
                <button type="button" onClick={onDisconnectCalendar} className={`${button} text-ink/70 hover:bg-ink/6 hover:text-ink`}>
                  {c.calDisconnect}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onConnectCalendar}
                disabled={busy !== null || !calendarReady}
                className={`${button} bg-ink text-paper hover:bg-ink/90`}
              >
                {busy === "calendar" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCalendarEvent aria-hidden />}
                {busy === "calendar" ? c.importing : c.calConnect}
              </button>
            )}
          </div>
        </Row>
      </>
    ) },
    install: { title: c.installTitle, value: install.mode === "installed" ? c.installedShort : undefined, body: (
      <>
        {install.mode === "installed" ? (
          <Row title={c.installedTitle} hint={c.installedHint}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sprout text-card">
              <TbCheck aria-hidden />
            </span>
          </Row>
        ) : install.mode === "desktop" ? (
          <Row title={c.installOnPhone} hint={c.desktopHint}>
            <span />
          </Row>
        ) : (
          <Row title={c.installTitle} hint={c.installBody}>
            <button
              type="button"
              onClick={() => (install.mode === "prompt" ? install.install() : setIosSteps(true))}
              className={`${button} bg-ink text-paper hover:bg-ink/90`}
            >
              {c.installCta}
            </button>
          </Row>
        )}
        {iosSteps && <IosSteps c={c} android={install.mode === "android"} onClose={() => setIosSteps(false)} />}
      </>
    ) },
    about: { title: c.aboutTitle, body: <About c={c} /> },
    data: { title: c.dataTitle, body: (
      <>
        <Row title={c.clearData} hint={c.dataHint}>
          <button
            type="button"
            onClick={() => window.confirm(c.clearConfirm) && onClear()}
            className={`${button} border border-redonion/30 text-redonion hover:bg-redonion/10`}
          >
            <TbTrashX aria-hidden /> {c.clearData}
          </button>
        </Row>
      </>
    ) },
  };
  const groups: { title: string; keys: (SectionKey | "how" | "rate")[] }[] = [
    { title: c.groupYou, keys: ["reminder", "feel", "mode", "style"] },
    { title: c.groupForecast, keys: ["place", "sources", "units"] },
    { title: c.groupMore, keys: ["calendar", "install", "how", "rate", "about", "data"] },
  ];
  const chevron = <TbChevronLeft aria-hidden className="shrink-0 text-ink/35 ltr:rotate-180" />;

  if (open) {
    const sec = sections[open];
    return (
      <div className="mx-auto max-w-2xl pb-8 pt-4 sm:pt-8">
        <button
          type="button"
          onClick={() => onOpen(null)}
          className="-ms-2 inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-[16px] font-medium text-ink/70 hover:text-ink"
        >
          <TbChevronRight aria-hidden className="ltr:rotate-180" /> {c.settingsTitle}
        </button>
        <h1 className="mt-1 text-[1.9rem] font-bold leading-tight tracking-tight text-ink">{sec.title}</h1>
        <div className="mt-4 rounded-3xl bg-card px-5 shadow-[0_1px_0_rgba(42,31,23,0.06)] sm:px-6">
          <div className="divide-y divide-ink/10 pt-4">{sec.body}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl pb-8 pt-4 sm:pt-8">
      <h1 className="text-[1.9rem] font-bold leading-tight tracking-tight text-ink">{c.settingsTitle}</h1>
      {groups.map((g) => (
        <section key={g.title} className="mt-5">
          <h2 className="mb-1.5 px-1.5 text-[13px] font-semibold text-ink/60">{g.title}</h2>
          <ul className="overflow-hidden rounded-[20px] bg-card shadow-[0_1px_0_rgba(42,31,23,0.06)]">
            {g.keys.map((k, i) => {
              const sec = k === "how" ? { title: c.tabs.how } : k === "rate" ? { title: c.rateOnion } : sections[k];
              const icon = "icon" in sec ? sec.icon : undefined;
              const value = "value" in sec ? sec.value : undefined;
              const tint = "tint" in sec ? sec.tint : undefined;
              return (
                <li key={k} className={i ? "border-t border-ink/[0.07]" : ""}>
                  <button
                    type="button"
                    onClick={() => (k === "how" ? onHow() : k === "rate" ? onRate() : onOpen(k))}
                    className="flex min-h-[54px] w-full items-center gap-3 px-4 text-start transition hover:bg-ink/3 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-copper"
                  >
                    {icon && <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-[17px] ${tint}`}>{icon}</span>}
                    <span className="min-w-0 flex-1 text-[16px] font-medium text-ink">{sec.title}</span>
                    {value && <span className="max-w-[45%] truncate text-[15px] text-ink/55">{value}</span>}
                    {chevron}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};

import { useEffect, useState } from "react";
import { TbCalendarEvent, TbCheck, TbCurrentLocation, TbLoader2, TbRefresh, TbTrashX } from "react-icons/tb";
import { ALL_SOURCES, REGIONAL_SOURCES, SourceId } from "../../shared/types";
import { Copy, SOURCE_LINKS, SOURCE_NAMES } from "../lib/i18n";
import { Lang, Place, Saved, Unit } from "../lib/plan";
import { Choice, Toggle } from "./Choice";
import { ModePicker } from "./ModePicker";
import { ReminderCard } from "./Reminder";
import { FeelDial } from "./Controls";
import { PlaceSearch } from "./PlaceSearch";
import { IosSteps, useInstall } from "./Install";
import { StylePicker } from "./StylePicker";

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

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl bg-card px-5 shadow-[0_1px_0_rgba(42,31,23,0.06),0_8px_24px_-16px_rgba(42,31,23,0.35)] sm:px-7">
    <h2 className="pt-6 text-[1.3rem] font-bold tracking-tight text-ink">{title}</h2>
    <div className="divide-y divide-ink/10">{children}</div>
  </section>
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
}) => {
  const [geo, setGeo] = useState<GeoState>("prompt");
  const install = useInstall();
  const [iosSteps, setIosSteps] = useState(false);
  const button =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-50";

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

  return (
    <div className="mx-auto max-w-3xl space-y-5 py-8 sm:py-12">
      <h1 className="text-[2.4rem] font-bold leading-none tracking-tight text-ink sm:text-[3rem]">{c.settingsTitle}</h1>

      <Card title={`${c.unitsLabel} · ${c.langLabel}`}>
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
      </Card>

      <section id="style" className="scroll-mt-6 rounded-3xl bg-card px-5 shadow-[0_1px_0_rgba(42,31,23,0.06),0_8px_24px_-16px_rgba(42,31,23,0.35)] sm:px-7">
        <h2 className="pt-6 text-[1.3rem] font-bold tracking-tight text-ink">{c.styleTitle}</h2>
        <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.styleHint}</p>
        <StylePicker value={saved.style} lang={saved.lang} label={c.styleTitle} onChange={(style) => update({ style })} />
      </section>

      <Card title={c.feelTitle}>
        <div className="pb-6">
          <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.feelHint}</p>
          <div className="mt-4">
            <FeelDial value={saved.feel} onChange={(f) => update({ feel: f })} c={c} unit={saved.unit} />
          </div>
        </div>
      </Card>

      <Card title={c.reminderTitle}>
        <ReminderCard saved={saved} update={update} vapidKey={vapidKey} c={c} />
      </Card>

      <Card title={c.modeTitle}>
        <div className="pb-6">
          <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.modeHint}</p>
          <div className="mt-4">
            <ModePicker value={saved.mode} onChange={(m) => update({ mode: m })} c={c} />
          </div>
        </div>
      </Card>

      <Card title={c.locationTitle}>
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
      </Card>

      <section id="sources" className="scroll-mt-6 rounded-3xl bg-card px-5 shadow-[0_1px_0_rgba(42,31,23,0.06),0_8px_24px_-16px_rgba(42,31,23,0.35)] sm:px-7">
        <h2 className="pt-6 text-[1.3rem] font-bold tracking-tight text-ink">{c.sourcesTitle}</h2>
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
      </section>

      <Card title={c.calTitle}>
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
                <button type="button" onClick={onDisconnectCalendar} className={`${button} text-ink/70 hover:bg-ink/[0.06] hover:text-ink`}>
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
      </Card>

      <Card title={c.installTitle}>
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
      </Card>

      <Card title={c.dataTitle}>
        <Row title={c.clearData} hint={c.dataHint}>
          <button
            type="button"
            onClick={() => window.confirm(c.clearConfirm) && onClear()}
            className={`${button} border border-redonion/30 text-redonion hover:bg-redonion/10`}
          >
            <TbTrashX aria-hidden /> {c.clearData}
          </button>
        </Row>
      </Card>
    </div>
  );
};

import { useState } from "react";
import { TbBellRinging, TbLoader2 } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Lang, Saved } from "../lib/plan";
import { currentSubscription, pushSupport, stopReminder, subscribe, syncReminder, testReminder, weekendFor } from "../lib/reminder";
import { Toggle } from "./Choice";
import { IosSteps } from "./Install";

const dayName = (i: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", { weekday: "short" }).format(new Date(2024, 0, 7 + i)).replace("יום ", "");

const timeInput =
  "h-11 w-[8.25rem] rounded-xl border border-ink/15 bg-card px-2 text-center text-[16px] tabular-nums text-ink outline-none focus:border-copper focus:ring-2 focus:ring-copper/25";

/**
 * The morning reminder's settings. Turning it on asks for notification permission and sends the
 * server a copy of the plan; App keeps that copy in step afterwards.
 */
export const ReminderCard = ({
  saved,
  update,
  vapidKey,
  c,
}: {
  saved: Saved;
  update: (p: Partial<Saved>) => void;
  vapidKey: string | null;
  c: Copy;
}) => {
  const r = saved.reminder;
  const support = pushSupport();
  const [busy, setBusy] = useState<"toggle" | "test" | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [steps, setSteps] = useState(false);
  const weekend = weekendFor(saved.lang);
  const setR = (patch: Partial<Saved["reminder"]>) => update({ reminder: { ...r, ...patch } });
  const usable = support === "ok" && !!vapidKey && vapidKey !== "mock";

  const toggle = async (on: boolean) => {
    setNote(null);
    setBusy("toggle");
    try {
      if (on) {
        const sub = await subscribe(vapidKey!);
        await syncReminder(sub, saved, { ...r, on: true });
        setR({ on: true });
      } else {
        await stopReminder(await currentSubscription());
        setR({ on: false });
      }
    } catch (e) {
      setNote(e instanceof Error && e.message === "denied" ? c.reminderDenied : c.reminderFailed);
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setNote(null);
    setBusy("test");
    try {
      const sub = await currentSubscription();
      if (!sub) throw new Error("no_sub");
      await syncReminder(sub, saved, r);
      const res = await testReminder(sub);
      setNote(res.ok ? c.reminderSent : c.reminderFailed);
    } catch {
      setNote(c.reminderFailed);
    } finally {
      setBusy(null);
    }
  };

  const blocked =
    !vapidKey ? c.reminderUnavailable : support === "install" ? c.reminderInstall : support === "unsupported" ? c.reminderUnsupported : null;
  const weekendDays = weekend.filter((d) => r.days.includes(d));

  return (
    <div className="pb-6">
      <p className="mt-0.5 text-[15px] leading-snug text-ink/60">{c.reminderHint}</p>

      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="text-[17px] font-semibold text-ink">{c.reminderOn}</span>
        {busy === "toggle" ? (
          <TbLoader2 className="animate-spin text-[22px] text-ink/60" aria-hidden />
        ) : (
          <Toggle checked={r.on && usable} onChange={toggle} label={c.reminderOn} disabled={!usable} />
        )}
      </div>

      {blocked && (
        <div className="mt-3 rounded-2xl bg-peel/25 p-4 text-[15px] leading-snug text-ink/80">
          {blocked}
          {support === "install" && (
            <button
              type="button"
              onClick={() => setSteps(true)}
              className="mt-2 block font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              {c.reminderHowInstall}
            </button>
          )}
        </div>
      )}

      <fieldset disabled={!usable || !r.on} className="mt-5 space-y-5 disabled:opacity-50">
        <div>
          <legend className="text-[15px] font-medium text-ink/70">{c.reminderDays}</legend>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, i) => i).map((i) => {
              const on = r.days.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setR({ days: on ? r.days.filter((d) => d !== i) : [...r.days, i].sort() })}
                  className={`min-h-[44px] rounded-xl text-[15px] font-semibold transition ${
                    on ? "bg-ink text-paper" : "bg-ink/[0.05] text-ink/60 hover:bg-ink/[0.08]"
                  }`}
                >
                  {dayName(i, saved.lang)}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-4">
          <span className="text-[15px] font-medium text-ink/70">{c.reminderAt}</span>
          <input type="time" step={300} value={r.at} onChange={(e) => e.target.value && setR({ at: e.target.value })} className={timeInput} />
        </label>

        {weekendDays.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-[15px] font-medium text-ink/70">{c.reminderWeekend}</span>
                <span className="block text-[14px] text-ink/50">
                  {c.reminderWeekendHint(c.and(weekendDays.map((d) => dayName(d, saved.lang))))}
                </span>
              </span>
              <Toggle
                checked={r.weekendAt !== null}
                onChange={(v) => setR({ weekendAt: v ? "09:00" : null })}
                label={c.reminderWeekend}
              />
            </div>
            {r.weekendAt !== null && (
              <div className="mt-3 flex justify-end">
                <input
                  type="time"
                  step={300}
                  value={r.weekendAt}
                  onChange={(e) => e.target.value && setR({ weekendAt: e.target.value })}
                  className={timeInput}
                  aria-label={c.reminderWeekend}
                />
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={test}
          disabled={busy !== null}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink/[0.06] px-4 text-[15px] font-semibold text-ink hover:bg-ink/[0.1]"
        >
          {busy === "test" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbBellRinging aria-hidden />}
          {c.reminderTest}
        </button>
      </fieldset>

      {note && (
        <p role="status" className="mt-3 text-[15px] text-ink/75">
          {note}
        </p>
      )}
      <p className="mt-4 text-[13px] leading-snug text-ink/50">{c.reminderPrivacy}</p>

      {steps && <IosSteps c={c} onClose={() => setSteps(false)} />}
    </div>
  );
};

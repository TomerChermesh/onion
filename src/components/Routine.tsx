import { useState } from "react";
import { TbCalendarRepeat, TbCopy, TbRotate } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Day, dayStart, Lang, Scope } from "../lib/plan";

const weekdayName = (i: number, lang: Lang, style: "long" | "short") => {
  // Any Sunday will do as an anchor for weekday names
  const d = new Date(2024, 0, 7 + i);
  return new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", { weekday: style }).format(d);
};

/**
 * Whether edits go to this weekday's routine or just this date, plus copying a routine to other days.
 * Calendar imports always land on the date, so a routine stays as you set it.
 */
export const Routine = ({
  day,
  scope,
  onScope,
  hasOneOff,
  onBackToRoutine,
  onCopy,
  c,
  lang,
}: {
  day: Day;
  scope: Scope;
  onScope: (s: Scope) => void;
  hasOneOff: boolean;
  onBackToRoutine: () => void;
  onCopy: (weekdays: number[]) => void;
  c: Copy;
  lang: Lang;
}) => {
  const d = dayStart(day);
  const wd = d.getDay();
  const dateShort = new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-US", { day: "numeric", month: "short" }).format(d);
  const [copying, setCopying] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const options: { value: Scope; label: string }[] = [
    { value: "week", label: c.scopeWeek(weekdayName(wd, lang, "long")) },
    { value: "date", label: c.scopeDate(dateShort) },
  ];

  return (
    <div className="mt-5">
      <div role="radiogroup" aria-label={c.scopeLabel} className="inline-flex max-w-full rounded-full bg-ink/[0.06] p-1">
        {options.map((o) => {
          const on = o.value === scope;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onScope(o.value)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper ${
                on ? "bg-card text-ink shadow-[0_2px_6px_rgba(42,31,23,0.18)]" : "text-ink/55 hover:text-ink"
              }`}
            >
              {o.value === "week" && <TbCalendarRepeat aria-hidden />}
              {o.label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[15px] leading-snug text-ink/60">
        {scope === "week" ? c.routineHint(weekdayName(wd, lang, "long")) : c.oneOffHint}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
        {hasOneOff && (
          <span className="inline-flex flex-wrap items-center gap-x-2 text-ink/70">
            {scope === "week" && c.hasOneOff(dateShort)}
            <button
              type="button"
              onClick={onBackToRoutine}
              className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              <TbRotate aria-hidden /> {c.backToRoutine}
            </button>
          </span>
        )}
        {scope === "week" && !copying && (
          <button
            type="button"
            onClick={() => setCopying(true)}
            className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
          >
            <TbCopy aria-hidden /> {c.copyTo}
          </button>
        )}
      </div>

      {scope === "week" && copying && (
        <div className="mt-3 rounded-2xl bg-card p-4 shadow-[0_1px_0_rgba(42,31,23,0.06)]">
          <p className="text-[15px] text-ink/70">{c.copyPick(weekdayName(wd, lang, "long"))}</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, i) => i).map((i) => {
              const self = i === wd;
              const on = self || picked.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={on}
                  disabled={self}
                  onClick={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                  className={`min-h-[44px] rounded-xl text-[15px] font-semibold transition ${
                    on ? "bg-ink text-paper" : "bg-ink/[0.05] text-ink/70 hover:bg-ink/[0.08]"
                  } disabled:opacity-60`}
                  aria-label={weekdayName(i, lang, "long")}
                >
                  {weekdayName(i, lang, lang === "he" ? "short" : "short").replace("יום ", "")}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={!picked.length}
              onClick={() => {
                onCopy(picked);
                setPicked([]);
                setCopying(false);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-paper disabled:opacity-40"
            >
              {c.copyApply}
            </button>
            <button
              type="button"
              onClick={() => {
                setPicked([]);
                setCopying(false);
              }}
              className="inline-flex min-h-[44px] items-center rounded-full px-4 text-[15px] font-semibold text-ink/70 hover:text-ink"
            >
              {c.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

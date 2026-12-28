import { useRef } from "react";
import { TbFlame, TbSnowflake } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Day, dayStart, Feel, Lang, Unit, WEEK } from "../lib/plan";

const locale = (lang: Lang) => (lang === "he" ? "he-IL" : "en-US");

/** "Today · Monday, December 28": says which day the advice is for */
export const dayTitle = (day: Day, lang: Lang, c: Copy) => {
  const long = new Intl.DateTimeFormat(locale(lang), { weekday: "long", day: "numeric", month: "long" }).format(dayStart(day));
  if (day === 0) return `${c.today} · ${long}`;
  if (day === 1) return `${c.tomorrow} · ${long}`;
  return long;
};

/**
 * The week ahead as seven date chips (month, day, weekday), always in one row.
 * Arrow keys move between days, like any radio group.
 */
export const DayStrip = ({ value, onChange, c, lang }: { value: Day; onChange: (d: Day) => void; c: Copy; lang: Lang }) => {
  const month = new Intl.DateTimeFormat(locale(lang), { month: "short" });
  const weekday = new Intl.DateTimeFormat(locale(lang), { weekday: lang === "he" ? "narrow" : "short" });
  const days = Array.from({ length: WEEK }, (_, i) => i);
  const move = (delta: number) => {
    const next = Math.min(WEEK - 1, Math.max(0, value + delta));
    onChange(next);
    requestAnimationFrame(() => document.getElementById(`day-${next}`)?.focus());
  };
  return (
    <div
      role="radiogroup"
      aria-label={c.dayLabel}
      onKeyDown={(e) => {
        // Arrows follow reading direction: in Hebrew, left is the next day
        const rtl = lang === "he";
        if (e.key === "ArrowRight") move(rtl ? -1 : 1);
        else if (e.key === "ArrowLeft") move(rtl ? 1 : -1);
        else if (e.key === "ArrowDown") move(1);
        else if (e.key === "ArrowUp") move(-1);
        else return;
        e.preventDefault();
      }}
      className="grid w-full max-w-[34rem] grid-cols-7 gap-1.5 sm:gap-2"
    >
      {days.map((d) => {
        const date = dayStart(d);
        const on = d === value;
        return (
          <button
            key={d}
            id={`day-${d}`}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={dayTitle(d, lang, c)}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(d)}
            className={`flex min-w-0 flex-col items-center rounded-2xl py-2 leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper ${
              on ? "bg-ink text-paper shadow-md" : "bg-card text-ink shadow-[0_1px_0_rgba(42,31,23,0.06)] hover:bg-white"
            }`}
          >
            <span className={`text-[10px] font-semibold uppercase tracking-wide sm:text-[11px] ${on ? "text-paper/70" : "text-ink/50"}`}>
              {month.format(date)}
            </span>
            <span className="my-1 text-[20px] font-bold tabular-nums sm:text-[22px]">{date.getDate()}</span>
            <span className={`truncate text-[11px] font-medium sm:text-[12px] ${on ? "text-paper/85" : d === 0 ? "text-copper" : "text-ink/60"}`}>
              {d === 0 ? c.todayShort : weekday.format(date)}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const FEELS: Feel[] = ["cold", "normal", "warm"];
const ANGLE: Record<Feel, number> = { cold: -70, normal: 0, warm: 70 };
const OFFSET_LABEL = (f: Feel, unit: Unit) => (f === "normal" ? "±0°" : `${f === "cold" ? "−" : "+"}${unit === "f" ? 5 : 3}°`);

/**
 * "I usually feel" as a thermostat: turn it, tap a side, or use the arrow keys.
 * Cold sits left and warm right in both languages, like a real dial.
 */
export const FeelDial = ({ value, onChange, c, unit }: { value: Feel; onChange: (f: Feel) => void; c: Copy; unit: Unit }) => {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const i = FEELS.indexOf(value);

  const fromPointer = (x: number, y: number) => {
    const r = ref.current!.getBoundingClientRect();
    const deg = (Math.atan2(x - (r.left + r.width / 2), -(y - (r.top + r.height / 2))) * 180) / Math.PI;
    const next: Feel = deg < -28 ? "cold" : deg > 28 ? "warm" : "normal";
    if (next !== value) onChange(next);
  };

  return (
    <div className="flex items-center gap-3" dir="ltr">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={c.feelLabel}
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={i}
        aria-valuetext={c.feel[value]}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), onChange(FEELS[Math.max(i - 1, 0)]));
          if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), onChange(FEELS[Math.min(i + 1, 2)]));
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX, e.clientY)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        className="relative h-[96px] w-[96px] shrink-0 cursor-grab touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-copper focus-visible:ring-offset-2 active:cursor-grabbing"
      >
        {/* Track: cold blue through neutral to warm orange */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{
            background: "conic-gradient(from -110deg, #6FA3D8 0deg, #E9E1D3 110deg, #EC8A3E 220deg, transparent 220deg)",
            WebkitMask: "radial-gradient(circle, transparent 58%, #000 59%)",
            mask: "radial-gradient(circle, transparent 58%, #000 59%)",
          }}
        />
        {/* The knob face */}
        <div
          aria-hidden
          className="absolute inset-[13px] rounded-full bg-card shadow-[0_6px_14px_-4px_rgba(42,31,23,0.35),inset_0_-3px_0_rgba(42,31,23,0.06)] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.3,1.5,0.5,1)]"
          style={{ transform: `rotate(${ANGLE[value]}deg)` }}
        >
          <span className="absolute left-1/2 top-[6px] h-3 w-1.5 -translate-x-1/2 rounded-full bg-ink" />
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center pt-2 text-[13px] font-semibold tabular-nums text-ink/70"
        >
          {OFFSET_LABEL(value, unit)}
        </span>
      </div>
      <div className="flex flex-col" dir={c.dir}>
        <span className="text-[14px] text-ink/60">{c.feelLabel}</span>
        <span className="flex items-center gap-1.5 text-[20px] font-semibold text-ink">
          {value === "cold" && <TbSnowflake className="text-[#4F86C0]" aria-hidden />}
          {value === "warm" && <TbFlame className="text-[#E0742A]" aria-hidden />}
          {c.feel[value]}
        </span>
        <span className="text-[13px] text-ink/50">{c.dialHint}</span>
      </div>
    </div>
  );
};

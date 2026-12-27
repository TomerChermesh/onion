import { useRef } from "react";
import { TbFlame, TbMoon, TbSnowflake, TbSun } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Day, Feel, Unit } from "../lib/plan";

/** Today / Tomorrow as a sky switch: the knob slides and the sky goes from day to night. */
export const DayFlip = ({ value, onChange, c }: { value: Day; onChange: (d: Day) => void; c: Copy }) => {
  const night = value === "tomorrow";
  const option = (d: Day, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      role="radio"
      aria-checked={value === d}
      onClick={() => onChange(d)}
      className={`relative z-10 flex h-full flex-1 items-center justify-center gap-2 text-[16px] font-medium transition-colors duration-500 focus-visible:outline-none ${
        value === d ? (night ? "text-[#1E2742]" : "text-ink") : night ? "text-[#C9D2EA]" : "text-ink/55"
      }`}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <div
      role="radiogroup"
      aria-label={c.dayLabel}
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          onChange(night ? "today" : "tomorrow");
        }
      }}
      className={`relative flex h-14 w-[260px] rounded-full p-1.5 transition-colors duration-500 focus-within:ring-2 focus-within:ring-copper focus-within:ring-offset-2 ${
        night ? "bg-[#26304F]" : "bg-[#F6D9A8]"
      }`}
    >
      {/* Stars come out at night */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${night ? "opacity-100" : "opacity-0"}`}
      >
        <span className="absolute start-[12%] top-[14%] h-1 w-1 rounded-full bg-white/70" />
        <span className="absolute start-[26%] bottom-[12%] h-0.5 w-0.5 rounded-full bg-white/60" />
        <span className="absolute start-[42%] top-[12%] h-0.5 w-0.5 rounded-full bg-white/80" />
      </span>
      <span
        aria-hidden
        className={`absolute top-1.5 h-11 w-[calc(50%-6px)] rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-all duration-500 [transition-timing-function:cubic-bezier(0.3,1.4,0.5,1)] ${
          night ? "start-[50%] bg-[#E7ECF8]" : "start-1.5 bg-[#FFF6E4]"
        }`}
      />
      {option(
        "today",
        c.today,
        <TbSun className={`text-[20px] transition-transform duration-500 ${night ? "" : "rotate-90 text-copper"}`} aria-hidden />,
      )}
      {option(
        "tomorrow",
        c.tomorrow,
        <TbMoon className={`text-[19px] transition-transform duration-500 ${night ? "-rotate-12 text-[#3D4C80]" : ""}`} aria-hidden />,
      )}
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

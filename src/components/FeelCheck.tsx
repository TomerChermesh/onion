import { useEffect, useRef, useState } from "react";
import { Copy, degDiff } from "../lib/i18n";
import { dateKey, dayStart, Felt, learnedTune, recentFelt, Saved, Unit } from "../lib/plan";
import { Style } from "../lib/styles";
import { itemArt } from "./Garments";

/*
 * Learning from how the weather felt. A small thermometer in the header, with a dot while a
 * question is waiting, opens one question about yesterday's advice: too cold, just right or too
 * warm. The answers stay on this device and nudge the advice for next time; Settings shows what
 * was learned and can reset it.
 */

const Art = ({ children, className }: { children: React.ReactNode; className: string }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
    {children}
  </svg>
);

const THERMO = (
  <>
    <rect x="12.4" y="3.5" width="7.2" height="20" rx="3.6" fill="#FBE3B4" />
    <rect x="14.4" y="10" width="3.2" height="13" rx="1.6" fill="#9B3354" />
    <circle cx="16" cy="24" r="5.2" fill="#9B3354" />
    <circle cx="14.4" cy="22.6" r="1.3" fill="#F4CE87" opacity=".8" />
    <path d="M20.6 8h2.4M20.6 12h3.4M20.6 16h2.4" stroke="#C8782F" strokeWidth="1.5" strokeLinecap="round" />
  </>
);
const COLD = (
  <>
    <circle cx="16" cy="5.6" r="3.2" fill="#F4CE87" />
    <path d="M5.5 21c0-7 4.6-12.4 10.5-12.4S26.5 14 26.5 21z" fill="#4A78AC" />
    <path d="M10 11.5v9.5M14 9.2V21M18 9.2V21M22 11.5v9.5" stroke="#2F5480" strokeWidth="1.3" strokeLinecap="round" opacity=".6" />
    <rect x="4" y="20" width="24" height="7" rx="3.5" fill="#86A9D2" />
  </>
);
const RIGHT = (
  <>
    <path d="M16 6.5c2.3 4.6 10 7.4 10 14.3 0 5.1-4.3 8.7-10 8.7s-10-3.6-10-8.7c0-6.9 7.7-9.7 10-14.3z" fill="#E3A453" />
    <path d="M16 6.8c-.8-2.3-2.6-3.2-4.4-2.9 1.3 1 2.8 2 4.4 2.9zM16 6.8c.9-2.6 2.9-3.4 4.7-3.1-1.4 1.2-3 2.2-4.7 3.1z" fill="#5E8C3A" />
    <circle cx="13" cy="19" r="1.3" fill="#2A1F17" />
    <circle cx="19" cy="19" r="1.3" fill="#2A1F17" />
    <path d="M12.8 22.6c1.8 1.5 4.6 1.5 6.4 0" fill="none" stroke="#2A1F17" strokeWidth="1.4" strokeLinecap="round" />
  </>
);
const HOT = (
  <>
    <circle cx="16" cy="16" r="7" fill="#E3A453" />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      const p = (r: number) => `${(16 + Math.cos(a) * r).toFixed(2)} ${(16 + Math.sin(a) * r).toFixed(2)}`;
      return <path key={i} d={`M${p(10)}L${p(13.5)}`} stroke="#C8782F" strokeWidth="2.4" strokeLinecap="round" />;
    })}
    <circle cx="16" cy="16" r="4" fill="#F4CE87" />
  </>
);
const FELT_ART: Record<Felt, React.ReactNode> = { cold: COLD, right: RIGHT, hot: HOT };

/** Yesterday, if its advice is still waiting for an answer and the question wasn't put off today */
export const pendingFelt = (s: Saved): string | null => {
  const y = dateKey(dayStart(-1));
  return s.worn?.[y] && !s.felt?.[y] && s.feltSkip !== dateKey(dayStart(0)) ? y : null;
};

/** The thermometer in the header, shown while a question is waiting */
export const FeltButton = ({ onClick, c }: { onClick: () => void; c: Copy }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={c.feltAsk}
    title={c.feltAsk}
    className="relative grid h-10 w-10 place-items-center rounded-full bg-ink/6 transition hover:bg-ink/10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper"
  >
    <Art className="h-7 w-7">{THERMO}</Art>
    <span aria-hidden className="absolute end-1 top-1 h-2.5 w-2.5 rounded-full bg-redonion ring-2 ring-paper motion-safe:animate-pulse" />
  </button>
);

/** The question: a bottom sheet on a phone, a dialog on a wide screen */
export const FeltSheet = ({
  worn,
  style,
  c,
  onAnswer,
  onLater,
  onClose,
}: {
  worn: { kind: string; layers: number };
  style: Style;
  c: Copy;
  onAnswer: (f: Felt) => void;
  onLater: () => void;
  onClose: () => void;
}) => {
  const [done, setDone] = useState<Felt | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(onClose, 1800);
    return () => clearTimeout(id);
  }, [done, onClose]);

  const opts: { id: Felt; tint: string }[] = [
    { id: "cold", tint: "bg-[#DCE8F4]" },
    { id: "right", tint: "bg-[#F4E6CC]" },
    { id: "hot", tint: "bg-[#F7E0C8]" },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="felt-q"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-[28px] bg-paper px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 shadow-2xl motion-safe:animate-[rise_.25s_ease-out] md:rounded-[28px] md:pb-6 md:pt-6"
      >
        <span aria-hidden className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-ink/15 md:hidden" />
        {done ? (
          <div role="status" className="flex flex-col items-center gap-3 px-2 py-6 text-center">
            <Art className="h-14 w-14">{FELT_ART[done]}</Art>
            <p className="text-[17px] font-semibold text-ink">{c.feltThanks[done]}</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-[20px] bg-peel/25">
                <svg viewBox="0 0 100 100" aria-hidden="true" className="h-12 w-12">
                  {itemArt(worn.kind, style, "felt-yesterday")}
                </svg>
              </span>
              <p id="felt-q" className="min-w-0 flex-1 text-[18px] font-bold leading-snug text-ink">
                {c.feltQuestion(worn.layers)}
              </p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {opts.map((o, i) => (
                <button
                  key={o.id}
                  ref={i === 0 ? first : undefined}
                  type="button"
                  onClick={() => {
                    onAnswer(o.id);
                    setDone(o.id);
                  }}
                  className={`flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-[20px] px-2 text-[15px] font-semibold text-ink transition active:scale-95 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper ${o.tint}`}
                >
                  <Art className="h-9 w-9">{FELT_ART[o.id]}</Art>
                  {c.feltName[o.id]}
                </button>
              ))}
            </div>
            <button type="button" onClick={onLater} className="mx-auto mt-3 block min-h-[44px] px-4 text-[15px] font-medium text-ink/55">
              {c.feltLater}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/** Counts up to a value */
const useCount = (to: number) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setV(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
};

/** In "How you handle the cold": what was learned, the answers behind it, and a reset */
export const FeelLearned = ({ saved, unit, c, onReset }: { saved: Saved; unit: Unit; c: Copy; onReset: () => void }) => {
  const tune = learnedTune(saved);
  const shown = useCount(Math.abs(tune));
  if (!recentFelt(saved).length) return <p className="mt-5 text-[14px] leading-snug text-ink/55">{c.feltNone}</p>;
  const dayShort = (d: Date) =>
    new Intl.DateTimeFormat(saved.lang === "he" ? "he-IL" : "en-US", { weekday: "narrow" }).format(d);
  // The last ten days, oldest first, each with its answer if there was one
  const days = Array.from({ length: 10 }, (_, i) => dayStart(i - 10));
  const dot: Record<Felt, string> = { cold: "bg-[#4A78AC]", right: "bg-sprout", hot: "bg-[#C8782F]" };
  const amount = `${(unit === "f" ? (shown * 9) / 5 : shown).toFixed(1)}°`;
  const text = tune === 0 ? c.feltEven : tune < 0 ? c.feltWarmer(amount) : c.feltLighter(amount);
  const spoken = tune === 0 ? c.feltEven : tune < 0 ? c.feltWarmer(degDiff(-tune, unit)) : c.feltLighter(degDiff(tune, unit));
  return (
    <div className="mt-5 rounded-[20px] bg-peel/15 px-4 py-4">
      <div className="flex items-center gap-3">
        <Art className="h-9 w-9 shrink-0">{tune < 0 ? COLD : tune > 0 ? HOT : RIGHT}</Art>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-ink/55">{c.feltLearned}</div>
          <div className="text-[19px] font-bold text-ink" aria-label={spoken}>
            {text}
          </div>
        </div>
        <button type="button" onClick={onReset} className="min-h-[40px] shrink-0 rounded-full bg-ink/6 px-4 text-[14px] font-medium text-ink/75">
          {c.feltReset}
        </button>
      </div>
      <ol className="mt-3.5 flex items-end justify-between gap-1" aria-label={c.feltDaysLabel}>
        {days.map((d) => {
          const f = saved.felt[dateKey(d)];
          return (
            <li key={d.getTime()} className="flex flex-1 flex-col items-center gap-1" aria-label={`${dayShort(d)}: ${f ? c.feltName[f] : c.feltNoAnswer}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${f ? dot[f] : "bg-ink/12"}`} />
              <span aria-hidden className="text-[10px] text-ink/40">
                {dayShort(d)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-[13px] text-ink/55">{c.feltWhy}</p>
    </div>
  );
};

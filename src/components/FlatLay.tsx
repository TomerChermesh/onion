import { ReactNode, useEffect, useRef, useState } from "react";
import { Copy, reasonFor } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Extra, Layer, Outfit } from "../lib/recommend";
import { Peeker } from "./Peeker";
import { TbHanger } from "react-icons/tb";
import { itemArt } from "./Garments";
import { ItemKind, Namer, shoeKind, Style } from "../lib/styles";

// The outfit laid out on a surface, seen from above, like packing for the day.
// Each item is a small flat illustration; new items drop into place.

// A fixed, slightly uneven tilt per item, so the layout feels placed by hand
const TILT: Record<string, number> = {
  tank: -3,
  tee: -3,
  long: -2,
  overshirt: 3,
  sweater: -2,
  jacket: 2,
  coat: 3,
  windbreaker: -2,
  raincoat: 3,
  gloves: -5,
  shorts: 2,
  pants: -1,
  sneakers: -4,
  flipflops: 3,
  boots: -3,
  umbrella: 14,
  sunglasses: -8,
  cap: 6,
  sunscreen: 12,
  scarf: -6,
  beanie: 5,
};


const Item = ({
  kind,
  label,
  size,
  delay,
  style,
  why,
  shaking,
  onTap,
}: {
  kind: string;
  label: string;
  size: "lg" | "md" | "sm";
  delay: number;
  style: Style;
  why: string;
  shaking: number;
  onTap: (kind: string, label: string, el: HTMLElement) => void;
}) => (
  <figure className="flex flex-col items-center gap-1.5">
    <button
      type="button"
      onClick={(e) => onTap(kind, label, e.currentTarget)}
      aria-label={why}
      className={`w-full rounded-2xl outline-none transition-transform focus-visible:ring-2 focus-visible:ring-copper active:scale-95 ${
        size === "lg" ? "max-w-[150px]" : size === "md" ? "max-w-[120px]" : "max-w-[76px]"
      }`}
    >
      {/* Keyed by the tap count so the wiggle restarts on every tap */}
      <span key={shaking} className={`block ${shaking ? "wiggle" : ""}`}>
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className={`block w-full ${shaking ? "" : "drop-in"}`}
          style={{ "--tilt": `${TILT[kind] ?? 0}deg`, transform: "rotate(var(--tilt))", animationDelay: `${delay}ms` } as React.CSSProperties}
        >
          <g filter="url(#lift)">{itemArt(kind, style, `fl-${style}-${kind}`)}</g>
        </svg>
      </span>
    </button>
    <figcaption className={`text-center leading-tight text-ink/70 ${size === "sm" ? "text-[13px]" : "text-[14px]"}`}>{label}</figcaption>
  </figure>
);

export const FlatLay = ({
  outfit,
  c,
  style,
  names,
  styleName,
  onChangeStyle,
  unit,
}: {
  outfit: Outfit;
  c: Copy;
  style: Style;
  names: Namer;
  styleName: string;
  onChangeStyle: () => void;
  unit: Unit;
}) => {
  // A tapped item wiggles, the onion looks at it and says why it's there
  const [taps, setTaps] = useState<Record<string, number>>({});
  const [said, setSaid] = useState<{ text: string; key: number } | null>(null);
  const [lookAt, setLookAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const why = (kind: string, label: string) => reasonFor(kind, label, outfit, c, unit, fmtHour);
  const onTap = (kind: string, label: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setLookAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setTaps((t) => ({ ...t, [kind]: (t[kind] ?? 0) + 1 }));
    setSaid({ text: why(kind, label), key: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaid(null), 5000);
  };
  const itemProps = (kind: string, label: string) => ({ why: why(kind, label), shaking: taps[kind] ?? 0, onTap });
  const tops: { kind: string; label: string }[] = [
    { kind: outfit.top, label: names.item(outfit.top) },
    ...outfit.layers.map((l: Layer) => ({ kind: l, label: names.item(l) })),
  ];
  const shoes = shoeKind(outfit.shoes, outfit.wetShoes);
  const extras = outfit.extras.map((e: Extra) => ({ kind: e, label: cap(c.extra[e]) }));
  let d = 0;
  const next = () => (d += 70);

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#EADFCB] p-5 pb-24 shadow-[inset_0_0_0_1px_rgba(42,31,23,0.06)] sm:p-7 sm:pb-24">
      {/* Linen texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(42,31,23,0.05) 0 1px, transparent 1px 5px)",
        }}
      />
      {/* Style switch: opens the style picker in Settings */}
      <button
        type="button"
        onClick={onChangeStyle}
        className="absolute end-3 top-3 z-10 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-card/90 px-3 text-[14px] font-medium text-ink shadow-sm transition hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
      >
        <TbHanger aria-hidden className="text-[17px]" />
        <span className="text-ink/60">{styleName}</span>
        <span className="underline decoration-ink/30 underline-offset-2">{c.changeStyle}</span>
      </button>
      <div className="relative pt-8">
        <div className={`grid gap-3 ${tops.length >= 3 ? "grid-cols-3" : tops.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {tops.map((t) => (
            <Item key={`${style}-${t.kind}`} kind={t.kind} label={t.label} size="lg" delay={next()} style={style} {...itemProps(t.kind, t.label)} />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-[1fr_1fr_auto] items-end gap-3">
          <Item
            key={`${style}-${outfit.bottom}`}
            kind={outfit.bottom}
            label={names.item(outfit.bottom)}
            size="md"
            delay={next()}
            style={style}
            {...itemProps(outfit.bottom, names.item(outfit.bottom))}
          />
          <Item key={`${style}-${shoes}`} kind={shoes} label={names.item(shoes)} size="md" delay={next()} style={style} {...itemProps(shoes, names.item(shoes))} />
          {extras.length > 0 && (
            <div className={`grid gap-x-2 gap-y-3 ${extras.length > 2 ? "grid-cols-2" : "grid-cols-1"}`}>
              {extras.map((e) => (
                <Item key={e.kind} kind={e.kind} label={e.label} size="sm" delay={next()} style={style} {...itemProps(e.kind, e.label)} />
              ))}
            </div>
          )}
        </div>
      </div>
      {/* The mascot peeks up from the empty bottom corner, and explains whatever you tap */}
      <Peeker className="absolute -bottom-2 start-6 w-[92px] sm:w-[104px]" lookAt={lookAt} />
      <div aria-live="polite" className="absolute bottom-5 end-4 start-[124px] sm:start-[140px]">
        {said && (
          <p
            key={said.key}
            className="bubble relative w-fit max-w-full rounded-2xl rounded-es-sm bg-card px-3.5 py-2.5 text-[14px] leading-snug text-ink shadow-[0_4px_14px_-6px_rgba(42,31,23,0.35)]"
          >
            {said.text}
          </p>
        )}
      </div>
    </div>
  );
};

const cap = (s: string) => s.replace(/^(a |an )/, "").replace(/^./, (m) => m.toUpperCase());

import { ReactNode, useEffect, useRef, useState } from "react";
import { Copy, reasonFor } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Extra, Layer, Outfit } from "../lib/recommend";
import { Peeker } from "./Peeker";
import { TbHanger } from "react-icons/tb";
import { garmentArt } from "./Garments";
import { ItemKind, Namer, shoeKind, Style } from "../lib/styles";

// The outfit laid out on a surface, seen from above, like packing for the day.
// Each item is a small flat illustration; new items drop into place.

const INK = "rgba(42,31,23,0.28)";
const SEAM = "rgba(42,31,23,0.22)";

const C = {
  base: "#FFFBF4",
  overshirt: "#B5543A",
  sweater: "#D9A441",
  jacket: "#5E6B3A",
  coat: "#4B403B",
  denim: "#3E5C7A",
  red: "#9B3354",
  green: "#5E8C3A",
  boot: "#7A5232",
};

const stroke = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" as const };

// Shared silhouettes, 100×100
const TEE = "M31 17 L42 11 Q50 18 58 11 L69 17 L89 32 L79 45 L70 39 L70 90 L30 90 L30 39 L21 45 L11 32 Z";
const LONG = "M31 17 L42 11 Q50 18 58 11 L69 17 L91 72 L80 76 L70 44 L70 90 L30 90 L30 44 L20 76 L9 72 Z";

const Art: Record<string, ReactNode> = {
  tank: (
    <>
      <path d="M36 10 L44 10 Q50 24 56 10 L64 10 Q64 27 73 34 L73 90 L27 90 L27 34 Q36 27 36 10Z" fill={C.base} {...stroke} />
      <path d="M44 10 Q50 24 56 10" fill="none" stroke={SEAM} strokeWidth={2} />
    </>
  ),
  tee: (
    <>
      <path d={TEE} fill={C.base} {...stroke} />
      <path d="M42 11 Q50 18 58 11" fill="none" stroke={SEAM} strokeWidth={2.5} />
      <path d="M30 84 H70" stroke={SEAM} strokeWidth={1} />
    </>
  ),
  long: (
    <>
      <path d={LONG} fill={C.base} {...stroke} />
      <path d="M42 11 Q50 18 58 11" fill="none" stroke={SEAM} strokeWidth={2.5} />
      <path d="M12 66 L22 70 M88 66 L78 70" stroke={SEAM} strokeWidth={2} />
    </>
  ),
  overshirt: (
    <>
      <defs>
        <pattern id="check" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={C.overshirt} />
          <path d="M0 4H8M4 0V8" stroke="rgba(255,255,255,0.16)" strokeWidth={2} />
        </pattern>
      </defs>
      <path d={LONG} fill="url(#check)" {...stroke} />
      <path d="M42 11 L50 22 L58 11 L54 9 L50 15 L46 9Z" fill="#9A4430" {...stroke} />
      <path d="M50 22 V90" stroke="rgba(0,0,0,0.25)" strokeWidth={1.5} />
      {[32, 46, 60, 74].map((y) => (
        <circle key={y} cx={53} cy={y} r={1.4} fill="#F2E6D8" />
      ))}
      <rect x={34} y={30} width={11} height={11} rx={1.5} fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth={1.4} />
    </>
  ),
  sweater: (
    <>
      <path d="M38 13 Q50 0 62 13 Q58 22 50 22 Q42 22 38 13Z" fill="#C2902F" {...stroke} />
      <path d={LONG} fill={C.sweater} {...stroke} />
      <path d="M42 12 Q50 22 58 12" fill="#C2902F" {...stroke} />
      <path d="M30 84 H70 M10 68 L21 72 M90 68 L79 72" stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
      <path d="M38 58 H62 L66 72 H34Z" fill="rgba(0,0,0,0.1)" />
      <path d="M46 22 V34 M54 22 V34" stroke={C.base} strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  jacket: (
    <>
      <path d="M29 17 L41 9 Q50 14 59 9 L71 17 L93 73 L80 78 L71 46 L71 91 L29 91 L29 46 L20 78 L7 73 Z" fill={C.jacket} {...stroke} />
      <path d="M41 9 L37 18 L46 20 L50 13 L54 20 L63 18 L59 9" fill="#4D5930" {...stroke} />
      <path d="M50 14 V91" stroke="#C9B98F" strokeWidth={1.8} strokeDasharray="2 2" />
      <path d="M33 60 H45 M55 60 H67" stroke="rgba(0,0,0,0.3)" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  windbreaker: (
    <>
      <path d="M38 14 Q50 2 62 14 L58 20 Q50 14 42 20Z" fill="#2F7F84" {...stroke} />
      <path d="M29 17 L41 11 Q50 16 59 11 L71 17 L92 72 L80 77 L71 46 L71 90 L29 90 L29 46 L20 77 L8 72 Z" fill="#3A9AA0" {...stroke} />
      <path d="M50 16 V90" stroke="rgba(0,0,0,0.28)" strokeWidth={1.6} />
      <path d="M29 56 H71 M14 62 L24 66 M86 62 L76 66" stroke="rgba(255,255,255,0.35)" strokeWidth={2.5} />
      <path d="M44 20 V30 M56 20 V30" stroke="#FFFBF4" strokeWidth={1.4} strokeLinecap="round" />
    </>
  ),
  raincoat: (
    <>
      <path d="M36 16 Q50 -2 64 16 L60 22 Q50 14 40 22Z" fill="#D9A400" {...stroke} />
      <path d="M30 16 L41 9 Q50 14 59 9 L70 16 L92 74 L80 79 L71 46 L74 96 L26 96 L29 46 L20 79 L8 74 Z" fill="#F2C230" {...stroke} />
      {[38, 54, 70].map((y) => (
        <rect key={y} x={46} y={y} width={8} height={3} rx={1.5} fill="#2A1F17" opacity={0.7} />
      ))}
      <path d="M32 80 H43 M57 80 H68" stroke="rgba(0,0,0,0.3)" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M44 22 V32 M56 22 V32" stroke="#2A1F17" strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
    </>
  ),
  coat: (
    <>
      <path d="M30 14 L41 7 Q50 12 59 7 L70 14 L92 74 L80 79 L71 46 L74 96 L26 96 L29 46 L20 79 L8 74 Z" fill={C.coat} {...stroke} />
      <path d="M41 7 L36 20 L44 30 L50 16 L56 30 L64 20 L59 7" fill="#3B322E" {...stroke} />
      {[42, 56, 70].map((y) => (
        <g key={y}>
          <circle cx={44} cy={y} r={2} fill="#A8927E" />
          <circle cx={56} cy={y} r={2} fill="#A8927E" />
        </g>
      ))}
      <path d="M31 82 H42 M58 82 H69" stroke="rgba(0,0,0,0.3)" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  shorts: (
    <>
      <path d="M22 22 H78 L83 72 H55 L50 44 L45 72 H17 Z" fill={C.denim} {...stroke} />
      <path d="M22 22 H78 V30 H22Z" fill="#34506B" />
      <path d="M28 30 Q33 40 26 44 M72 30 Q67 40 74 44" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.4} />
      <path d="M19 66 H45 M55 66 H81" stroke="rgba(255,255,255,0.2)" strokeWidth={1.4} />
    </>
  ),
  pants: (
    <>
      <path d="M28 4 H72 L77 96 H57 L50 32 L43 96 H23 Z" fill={C.denim} {...stroke} />
      <path d="M28 4 H72 V11 H28Z" fill="#34506B" />
      <path d="M33 11 Q37 20 31 24 M67 11 Q63 20 69 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.4} />
      <path d="M50 11 V30" stroke="rgba(255,255,255,0.22)" strokeWidth={1.4} />
    </>
  ),
  sneakers: (
    <>
      {[30, 68].map((x, i) => (
        <g key={x} transform={`rotate(${i ? 8 : -8} ${x} 50)`}>
          <path
            d={`M${x - 13} 30 Q${x - 13} 10 ${x} 10 Q${x + 13} 10 ${x + 13} 30 L${x + 12} 80 Q${x} 92 ${x - 12} 80 Z`}
            fill="#F3EEE4"
            {...stroke}
          />
          <path d={`M${x - 7} 34 Q${x} 26 ${x + 7} 34 V62 Q${x} 68 ${x - 7} 62Z`} fill="#E1D8C8" />
          {[38, 45, 52].map((y) => (
            <path key={y} d={`M${x - 6} ${y} L${x + 6} ${y + 3} M${x + 6} ${y} L${x - 6} ${y + 3}`} stroke={C.red} strokeWidth={1.4} />
          ))}
        </g>
      ))}
    </>
  ),
  flipflops: (
    <>
      {[32, 68].map((x, i) => (
        <g key={x} transform={`rotate(${i ? 7 : -7} ${x} 50)`}>
          <path
            d={`M${x - 11} 26 Q${x - 12} 8 ${x} 8 Q${x + 12} 8 ${x + 11} 26 L${x + 10} 80 Q${x} 94 ${x - 10} 80 Z`}
            fill={C.red}
            {...stroke}
          />
          <path d={`M${x} 22 L${x - 11} 46 M${x} 22 L${x + 11} 46`} stroke="#F3EEE4" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  boots: (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i * 8} ${i * 14})`}>
          <path d="M20 10 H44 V52 Q44 58 52 60 L76 64 Q84 66 84 74 V78 H18 V14 Z" fill={C.boot} {...stroke} />
          <path d="M18 72 H84" stroke="#4B3220" strokeWidth={5} />
          <path d="M20 18 H44" stroke="rgba(0,0,0,0.2)" strokeWidth={4} />
        </g>
      ))}
    </>
  ),
  umbrella: (
    <>
      <path d="M50 6 L35 72 Q42 76 50 72 Q58 76 65 72 Z" fill={C.red} {...stroke} />
      <path d="M50 8 L44 72 M50 8 L56 72" stroke="rgba(0,0,0,0.18)" strokeWidth={1.4} />
      <rect x={40} y={44} width={20} height={6} rx={2} fill="#6E1F3B" />
      <circle cx={50} cy={47} r={1.6} fill="#F2E6D8" />
      <path d="M50 73 V86 Q50 95 59 95 Q66 95 66 88" fill="none" stroke="#2A1F17" strokeWidth={4.5} strokeLinecap="round" />
    </>
  ),
  sunglasses: (
    <>
      <path d="M12 40 H88" stroke="#2A1F17" strokeWidth={3} strokeLinecap="round" />
      <path d="M14 40 Q14 62 30 62 Q44 62 45 40Z" fill="#2A1F17" />
      <path d="M86 40 Q86 62 70 62 Q56 62 55 40Z" fill="#2A1F17" />
      <path d="M20 46 L26 52 M62 46 L68 52" stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  cap: (
    <>
      <path d="M50 70 Q88 70 86 92 Q70 98 50 98 Q30 98 14 92 Q12 70 50 70Z" fill="#4E7A33" {...stroke} />
      <circle cx={50} cy={46} r={32} fill={C.green} {...stroke} />
      <path d="M50 14 V78 M22 30 Q50 52 78 30" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={1.6} />
      <circle cx={50} cy={46} r={3} fill="#4E7A33" />
    </>
  ),
  sunscreen: (
    <>
      <rect x={34} y={14} width={32} height={64} rx={8} fill="#FFFBF4" {...stroke} />
      <rect x={40} y={78} width={20} height={12} rx={3} fill="#E8833A" {...stroke} />
      <circle cx={50} cy={40} r={9} fill="#F4CE87" />
      <path d="M38 58 H62" stroke="#E8833A" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  scarf: (
    <>
      <path d="M20 24 Q50 14 80 24 L80 40 Q50 30 20 40 Z" fill={C.red} {...stroke} />
      <path d="M58 32 L72 32 L68 86 L54 86 Z" fill={C.red} {...stroke} />
      <path d="M54 86 V94 M58 86 V94 M62 86 V94 M66 86 V94" stroke={C.red} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M22 30 Q50 21 78 30" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
    </>
  ),
  gloves: (
    <>
      {[30, 68].map((x, i) => (
        <g key={x} transform={`rotate(${i ? 10 : -10} ${x} 55)`}>
          <path
            d={`M${x - 12} 90 V52 Q${x - 12} 42 ${x - 6} 42 V24 Q${x - 6} 19 ${x - 2} 19 Q${x + 2} 19 ${x + 2} 24 V40 V20 Q${x + 2} 15 ${x + 6} 15 Q${x + 10} 15 ${x + 10} 20 V44 Q${x + 14} 40 ${x + 16} 46 L${x + 12} 62 V90 Z`}
            fill="#5E6B3A"
            {...stroke}
          />
          <rect x={x - 13} y={80} width={26} height={10} rx={3} fill="#4D5930" />
        </g>
      ))}
    </>
  ),
  beanie: (
    <>
      <path d="M18 70 Q18 24 50 24 Q82 24 82 70Z" fill={C.red} {...stroke} />
      <rect x={14} y={64} width={72} height={20} rx={6} fill="#84284A" {...stroke} />
      <path d="M24 66 V82 M34 66 V82 M44 66 V82 M54 66 V82 M64 66 V82 M74 66 V82" stroke="rgba(0,0,0,0.18)" strokeWidth={2} />
      <circle cx={50} cy={22} r={10} fill="#FFFBF4" {...stroke} />
    </>
  ),
};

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

const CLOTHES = new Set(["tank", "tee", "long", "overshirt", "sweater", "windbreaker", "jacket", "raincoat", "coat", "shorts", "pants", "sneakers", "flipflops", "boots", "bootsWet"]);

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
        size === "lg" ? "max-w-[150px]" : size === "md" ? "max-w-[120px]" : "max-w-[64px]"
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
          <g filter="url(#lift)">{CLOTHES.has(kind) ? garmentArt(kind as ItemKind, style, `${style}-${kind}`) : Art[kind]}</g>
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
  const timer = useRef<ReturnType<typeof setTimeout>>();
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
      <svg width="0" height="0" className="absolute">
        <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#2A1F17" floodOpacity="0.18" />
        </filter>
      </svg>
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

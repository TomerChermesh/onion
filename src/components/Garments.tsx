import { ReactNode } from "react";
import { ItemKind, Style } from "../lib/styles";

// Flat, top-down clothing drawings, 100×100. Each style describes its garments with a small spec
// (shape, colors, collar, front, pattern, pockets) and one renderer draws them all, so the five
// styles stay consistent with each other.

const LINE = "rgba(42,31,23,0.28)";
const SHADE = "rgba(0,0,0,0.2)";
const LIGHT = "rgba(255,255,255,0.35)";
const s = { stroke: LINE, strokeWidth: 1.5, strokeLinejoin: "round" as const };

const SHAPES = {
  tank: "M36 10 L44 10 Q50 24 56 10 L64 10 Q64 27 73 34 L73 90 L27 90 L27 34 Q36 27 36 10Z",
  tee: "M31 17 L42 11 Q50 18 58 11 L69 17 L89 32 L79 45 L70 39 L70 90 L30 90 L30 39 L21 45 L11 32 Z",
  long: "M31 17 L42 11 Q50 18 58 11 L69 17 L91 72 L80 76 L70 44 L70 90 L30 90 L30 44 L20 76 L9 72 Z",
  jacket: "M29 17 L41 9 Q50 14 59 9 L71 17 L93 73 L80 78 L71 46 L71 91 L29 91 L29 46 L20 78 L7 73 Z",
  coat: "M30 14 L41 7 Q50 12 59 7 L70 14 L92 74 L80 79 L71 46 L74 96 L26 96 L29 46 L20 79 L8 74 Z",
};

type Shape = keyof typeof SHAPES;
type Collar = "crew" | "v" | "polo" | "shirt" | "hood" | "lapel" | "stand" | "furhood";
type Front = "none" | "buttons" | "double" | "zip" | "halfzip" | "toggles" | "snaps";
type Pattern = "none" | "stripes" | "check" | "cord" | "cable" | "quilt" | "panel" | "rib";
type Pocket = "none" | "kangaroo" | "patch" | "chest" | "welt";

interface TopSpec {
  shape: Shape;
  fill: string;
  accent: string;
  collar: Collar;
  front?: Front;
  pattern?: Pattern;
  pocket?: Pocket;
  cuffs?: boolean;
  sleeveStripes?: boolean;
  belt?: boolean;
}

type PantsCut = "straight" | "jogger" | "flare" | "cargo" | "chino";
interface BottomSpec {
  fill: string;
  accent: string;
  cut: PantsCut;
  pattern?: "none" | "cord";
  stripe?: boolean;
}

type ShoeCut = "classic" | "running" | "loafer" | "hightop" | "trail" | "flip" | "slide" | "sandal" | "boot" | "chelsea" | "desert" | "hiking" | "rubber";
interface ShoeSpec {
  cut: ShoeCut;
  fill: string;
  accent: string;
}

type Spec = TopSpec | BottomSpec | ShoeSpec;

const STYLE_SPECS: Record<Style, Record<ItemKind, Spec>> = {
  casual: {
    tank: { shape: "tank", fill: "#FFFBF4", accent: "#E4DCCD", collar: "crew" },
    tee: { shape: "tee", fill: "#FFFBF4", accent: "#E4DCCD", collar: "crew" },
    long: { shape: "long", fill: "#FFFBF4", accent: "#E4DCCD", collar: "crew", cuffs: true },
    overshirt: { shape: "long", fill: "#B5543A", accent: "#F2E6D8", collar: "shirt", front: "buttons", pattern: "check", pocket: "chest" },
    sweater: { shape: "long", fill: "#D9A441", accent: "#C2902F", collar: "hood", pocket: "kangaroo", cuffs: true },
    windbreaker: { shape: "jacket", fill: "#3A9AA0", accent: "#2F7F84", collar: "hood", front: "zip" },
    jacket: { shape: "jacket", fill: "#5C7FA8", accent: "#46668C", collar: "shirt", front: "buttons", pocket: "chest", pattern: "rib" },
    raincoat: { shape: "coat", fill: "#F2C230", accent: "#D9A400", collar: "hood", front: "snaps" },
    coat: { shape: "coat", fill: "#5E6B3A", accent: "#4D5930", collar: "furhood", front: "zip", pocket: "patch" },
    pants: { fill: "#3E5C7A", accent: "#34506B", cut: "straight" },
    shorts: { fill: "#3E5C7A", accent: "#34506B", cut: "straight" },
    sneakers: { cut: "classic", fill: "#F3EEE4", accent: "#9B3354" },
    flipflops: { cut: "flip", fill: "#9B3354", accent: "#F3EEE4" },
    boots: { cut: "boot", fill: "#7A5232", accent: "#4B3220" },
    bootsWet: { cut: "boot", fill: "#7A5232", accent: "#4B3220" },
  },
  sporty: {
    tank: { shape: "tank", fill: "#2FA4A9", accent: "#1F7F84", collar: "crew", pattern: "panel" },
    tee: { shape: "tee", fill: "#2FA4A9", accent: "#1F7F84", collar: "crew", pattern: "panel" },
    long: { shape: "long", fill: "#2B3A55", accent: "#2FA4A9", collar: "crew", pattern: "panel", cuffs: true },
    overshirt: { shape: "long", fill: "#A7C7D9", accent: "#7FA9C0", collar: "stand", front: "halfzip" },
    sweater: { shape: "long", fill: "#23262B", accent: "#FFFBF4", collar: "stand", front: "zip", sleeveStripes: true, cuffs: true },
    windbreaker: { shape: "jacket", fill: "#F07A3A", accent: "#C95E24", collar: "hood", front: "zip" },
    jacket: { shape: "jacket", fill: "#3F6E8C", accent: "#2E5570", collar: "stand", front: "zip", pocket: "welt" },
    raincoat: { shape: "jacket", fill: "#B9D34A", accent: "#94AC33", collar: "hood", front: "zip" },
    coat: { shape: "jacket", fill: "#23262B", accent: "#3A3E45", collar: "stand", front: "zip", pattern: "quilt" },
    pants: { fill: "#6B6F78", accent: "#55595F", cut: "jogger", stripe: true },
    shorts: { fill: "#23262B", accent: "#3A3E45", cut: "straight", stripe: true },
    sneakers: { cut: "running", fill: "#F3EEE4", accent: "#F07A3A" },
    flipflops: { cut: "slide", fill: "#23262B", accent: "#F3EEE4" },
    boots: { cut: "trail", fill: "#6B6F78", accent: "#F07A3A" },
    bootsWet: { cut: "trail", fill: "#3F4651", accent: "#F07A3A" },
  },
  smart: {
    tank: { shape: "tank", fill: "#EDE4D3", accent: "#D8CBB3", collar: "crew" },
    tee: { shape: "tee", fill: "#2E3F5C", accent: "#22304A", collar: "polo", front: "buttons" },
    long: { shape: "long", fill: "#CFE0F2", accent: "#AFC6E0", collar: "shirt", front: "buttons", cuffs: true },
    overshirt: { shape: "long", fill: "#D8CBB3", accent: "#BFAF92", collar: "v", front: "buttons", cuffs: true, pocket: "welt" },
    sweater: { shape: "long", fill: "#7A2E3B", accent: "#5E222D", collar: "v", cuffs: true, pattern: "rib" },
    windbreaker: { shape: "jacket", fill: "#C2A878", accent: "#A88F60", collar: "stand", front: "zip", pocket: "welt" },
    jacket: { shape: "jacket", fill: "#3C4250", accent: "#2C313C", collar: "lapel", front: "buttons", pocket: "welt" },
    raincoat: { shape: "coat", fill: "#C9A877", accent: "#A9895A", collar: "lapel", front: "double", belt: true },
    coat: { shape: "coat", fill: "#B98A57", accent: "#97703F", collar: "lapel", front: "buttons", pocket: "welt" },
    pants: { fill: "#C2A878", accent: "#A88F60", cut: "chino" },
    shorts: { fill: "#C2A878", accent: "#A88F60", cut: "chino" },
    sneakers: { cut: "loafer", fill: "#6B4A2E", accent: "#4B3220" },
    flipflops: { cut: "sandal", fill: "#7A5232", accent: "#4B3220" },
    boots: { cut: "chelsea", fill: "#4B3220", accent: "#2A1F17" },
    bootsWet: { cut: "chelsea", fill: "#3B2A1C", accent: "#2A1F17" },
  },
  vintage: {
    tank: { shape: "tank", fill: "#F4EAD5", accent: "#DCCCAA", collar: "crew", pattern: "rib" },
    tee: { shape: "tee", fill: "#F4EAD5", accent: "#2E4A7A", collar: "crew", pattern: "stripes" },
    long: { shape: "long", fill: "#F4EAD5", accent: "#B5543A", collar: "crew", pattern: "stripes" },
    overshirt: { shape: "tee", fill: "#9FCFB8", accent: "#F4EAD5", collar: "shirt", front: "buttons", pattern: "panel" },
    sweater: { shape: "long", fill: "#EFE3C8", accent: "#D3C29E", collar: "crew", pattern: "cable", cuffs: true },
    windbreaker: { shape: "jacket", fill: "#2A2D35", accent: "#F4EAD5", collar: "shirt", front: "snaps" },
    jacket: { shape: "jacket", fill: "#A65A2E", accent: "#864520", collar: "shirt", front: "buttons", pattern: "cord", pocket: "patch" },
    raincoat: { shape: "coat", fill: "#B9A57A", accent: "#9A875D", collar: "shirt", front: "buttons" },
    coat: { shape: "coat", fill: "#B98A57", accent: "#5E3A1E", collar: "hood", front: "toggles", pocket: "patch" },
    pants: { fill: "#7A4E2D", accent: "#5E3A1E", cut: "flare", pattern: "cord" },
    shorts: { fill: "#C9A66B", accent: "#A88850", cut: "chino" },
    sneakers: { cut: "hightop", fill: "#B5543A", accent: "#F4EAD5" },
    flipflops: { cut: "sandal", fill: "#A65A2E", accent: "#5E3A1E" },
    boots: { cut: "desert", fill: "#C9A66B", accent: "#7A5232" },
    bootsWet: { cut: "rubber", fill: "#5E6B3A", accent: "#3E4626" },
  },
  outdoor: {
    tank: { shape: "tank", fill: "#8A9A7B", accent: "#6F7F61", collar: "crew" },
    tee: { shape: "tee", fill: "#8A9A7B", accent: "#6F7F61", collar: "crew" },
    long: { shape: "long", fill: "#3F4651", accent: "#2E343D", collar: "stand", front: "halfzip", cuffs: true },
    overshirt: { shape: "long", fill: "#E8B04A", accent: "#C88F2C", collar: "stand", front: "halfzip", pocket: "chest" },
    sweater: { shape: "long", fill: "#E07A3A", accent: "#B85E24", collar: "stand", front: "zip", pocket: "chest", cuffs: true },
    windbreaker: { shape: "jacket", fill: "#9DB8C9", accent: "#7C99AC", collar: "hood", front: "zip" },
    jacket: { shape: "jacket", fill: "#2F6690", accent: "#234E70", collar: "stand", front: "zip", pocket: "welt" },
    raincoat: { shape: "jacket", fill: "#C0392B", accent: "#962B20", collar: "hood", front: "zip", pocket: "welt" },
    coat: { shape: "jacket", fill: "#3E6B48", accent: "#2E5236", collar: "hood", front: "zip", pattern: "quilt" },
    pants: { fill: "#8A7F5E", accent: "#6E6447", cut: "cargo" },
    shorts: { fill: "#8A7F5E", accent: "#6E6447", cut: "cargo" },
    sneakers: { cut: "trail", fill: "#7C8590", accent: "#E07A3A" },
    flipflops: { cut: "sandal", fill: "#3F4651", accent: "#E07A3A" },
    boots: { cut: "hiking", fill: "#7A5232", accent: "#C0392B" },
    bootsWet: { cut: "hiking", fill: "#5A3E26", accent: "#C0392B" },
  },
};

// ---------- Tops and layers ----------

const patternFill = (p: Pattern, accent: string, clip: string): ReactNode => {
  const lines: ReactNode[] = [];
  if (p === "stripes") for (let y = 22; y < 98; y += 9) lines.push(<rect key={y} x={0} y={y} width={100} height={4} fill={accent} opacity={0.85} />);
  if (p === "check")
    for (let i = 0; i < 100; i += 8)
      lines.push(<path key={i} d={`M0 ${i}H100M${i} 0V100`} stroke="rgba(255,255,255,0.18)" strokeWidth={2} />);
  if (p === "cord") for (let x = 4; x < 100; x += 3.5) lines.push(<path key={x} d={`M${x} 0V100`} stroke={SHADE} strokeWidth={0.9} />);
  if (p === "rib") for (let x = 4; x < 100; x += 5) lines.push(<path key={x} d={`M${x} 0V100`} stroke="rgba(0,0,0,0.1)" strokeWidth={1.2} />);
  if (p === "quilt") for (let y = 24; y < 98; y += 10) lines.push(<path key={y} d={`M0 ${y} Q50 ${y + 4} 100 ${y}`} fill="none" stroke={SHADE} strokeWidth={1.6} />);
  if (p === "cable")
    [38, 50, 62].forEach((x) => {
      let d = `M${x} 14`;
      for (let y = 14; y < 96; y += 8) d += ` Q${x + 4} ${y + 4} ${x} ${y + 8}`;
      lines.push(<path key={x} d={d} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={2.4} />);
    });
  if (p === "panel")
    lines.push(
      <g key="panel">
        <path d="M0 0 H38 V100 H0Z" fill={accent} opacity={0.55} />
        <path d="M62 0 H100 V100 H62Z" fill={accent} opacity={0.55} />
      </g>
    );
  return lines.length ? <g clipPath={`url(#${clip})`}>{lines}</g> : null;
};

const collarArt = (c: Collar, fill: string, accent: string, shape: Shape): ReactNode => {
  const top = shape === "coat" ? 7 : shape === "jacket" ? 9 : 11;
  switch (c) {
    case "crew":
      return <path d={`M42 ${top} Q50 ${top + 7} 58 ${top}`} fill="none" stroke={SHADE} strokeWidth={2.5} />;
    case "v":
      return <path d={`M42 ${top} L50 ${top + 16} L58 ${top}`} fill={accent} {...s} />;
    case "polo":
      return (
        <>
          <path d={`M42 ${top} L47 ${top + 9} L50 ${top + 3} L53 ${top + 9} L58 ${top}`} fill={accent} {...s} />
          <path d={`M50 ${top + 3} V${top + 16}`} stroke={SHADE} strokeWidth={1.4} />
          <circle cx={51.5} cy={top + 8} r={1.2} fill="#F2E6D8" />
          <circle cx={51.5} cy={top + 13} r={1.2} fill="#F2E6D8" />
        </>
      );
    case "shirt":
      return <path d={`M41 ${top} L37 ${top + 9} L46 ${top + 11} L50 ${top + 4} L54 ${top + 11} L63 ${top + 9} L59 ${top}`} fill={accent} {...s} />;
    case "stand":
      return <path d={`M42 ${top - 2} H58 V${top + 4} Q50 ${top + 7} 42 ${top + 4}Z`} fill={accent} {...s} />;
    case "lapel":
      return <path d={`M41 ${top} L36 ${top + 13} L44 ${top + 23} L50 ${top + 9} L56 ${top + 23} L64 ${top + 13} L59 ${top}`} fill={accent} {...s} />;
    case "hood":
    case "furhood":
      return (
        <>
          <path d={`M42 ${top + 9} Q50 ${top + 13} 58 ${top + 9}`} fill="none" stroke={SHADE} strokeWidth={2} />
          {c === "furhood" && <path d={`M37 ${top + 3} Q50 ${top - 6} 63 ${top + 3}`} fill="none" stroke="#D8CBB3" strokeWidth={5} strokeLinecap="round" strokeDasharray="1.5 2.5" />}
        </>
      );
  }
};

/** The hood sits behind the body, so it's drawn first */
const hoodBehind = (c: Collar, accent: string, shape: Shape): ReactNode => {
  if (c !== "hood" && c !== "furhood") return null;
  const top = shape === "coat" ? 7 : shape === "jacket" ? 9 : 11;
  return <path d={`M37 ${top + 3} Q50 ${top - 12} 63 ${top + 3} Q58 ${top + 11} 50 ${top + 11} Q42 ${top + 11} 37 ${top + 3}Z`} fill={accent} {...s} />;
};

const frontArt = (f: Front, accent: string, shape: Shape): ReactNode => {
  const top = shape === "coat" ? 18 : shape === "jacket" ? 16 : 18;
  const bottom = shape === "coat" ? 96 : shape === "jacket" ? 91 : 90;
  switch (f) {
    case "buttons":
      return (
        <>
          <path d={`M50 ${top} V${bottom}`} stroke={SHADE} strokeWidth={1.4} />
          {Array.from({ length: 4 }, (_, i) => (
            <circle key={i} cx={53} cy={top + 10 + i * ((bottom - top - 20) / 3)} r={1.6} fill="#F2E6D8" />
          ))}
        </>
      );
    case "double":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={44} cy={top + 14 + i * 12} r={1.8} fill="#5E4630" />
              <circle cx={56} cy={top + 14 + i * 12} r={1.8} fill="#5E4630" />
            </g>
          ))}
        </>
      );
    case "zip":
      return <path d={`M50 ${top - 4} V${bottom}`} stroke="#C9B98F" strokeWidth={1.8} strokeDasharray="2 2" />;
    case "halfzip":
      return <path d={`M50 ${top - 6} V${top + 16}`} stroke="#C9B98F" strokeWidth={1.8} strokeDasharray="2 2" />;
    case "snaps":
      return (
        <>
          <path d={`M50 ${top} V${bottom}`} stroke={SHADE} strokeWidth={1.4} />
          {Array.from({ length: 4 }, (_, i) => (
            <circle key={i} cx={50} cy={top + 8 + i * ((bottom - top - 16) / 3)} r={2} fill={accent} stroke={SHADE} strokeWidth={0.8} />
          ))}
        </>
      );
    case "toggles":
      return (
        <>
          <path d={`M50 ${top} V${bottom}`} stroke={SHADE} strokeWidth={1.4} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={45} y={top + 12 + i * 16} width={10} height={3} rx={1.5} fill="#EFE3C8" stroke={SHADE} strokeWidth={0.8} />
          ))}
        </>
      );
    default:
      return null;
  }
};

const pocketArt = (p: Pocket, shape: Shape): ReactNode => {
  const hem = shape === "coat" ? 96 : shape === "jacket" ? 91 : 90;
  switch (p) {
    case "kangaroo":
      return <path d={`M38 ${hem - 32} H62 L66 ${hem - 18} H34Z`} fill="rgba(0,0,0,0.1)" />;
    case "patch":
      return (
        <>
          <rect x={32} y={hem - 22} width={13} height={12} rx={1.5} fill="none" stroke={SHADE} strokeWidth={1.4} />
          <rect x={55} y={hem - 22} width={13} height={12} rx={1.5} fill="none" stroke={SHADE} strokeWidth={1.4} />
        </>
      );
    case "chest":
      return <rect x={34} y={28} width={10} height={10} rx={1.5} fill="none" stroke={SHADE} strokeWidth={1.4} />;
    case "welt":
      return <path d={`M32 ${hem - 26} H44 M56 ${hem - 26} H68`} stroke={SHADE} strokeWidth={1.8} strokeLinecap="round" />;
    default:
      return null;
  }
};

const Top = ({ spec, uid }: { spec: TopSpec; uid: string }) => {
  const d = SHAPES[spec.shape];
  const clip = `clip-${uid}`;
  const longSleeve = spec.shape !== "tee" && spec.shape !== "tank";
  const hem = spec.shape === "coat" ? 96 : spec.shape === "jacket" ? 91 : 90;
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      {hoodBehind(spec.collar, spec.accent, spec.shape)}
      <path d={d} fill={spec.fill} {...s} />
      {patternFill(spec.pattern ?? "none", spec.accent, clip)}
      {spec.sleeveStripes && longSleeve && (
        <path d="M24 26 L13 70 M27 27 L16 71 M76 26 L87 70 M73 27 L84 71" stroke={spec.accent} strokeWidth={1.8} opacity={0.9} />
      )}
      {spec.cuffs && longSleeve && (
        <path d={`M11 66 L21 70 M89 66 L79 70 M30 ${hem - 5} H70`} stroke={SHADE} strokeWidth={4} />
      )}
      {spec.belt && (
        <>
          <path d="M29 56 H71" stroke={spec.accent} strokeWidth={5} />
          <rect x={46} y={53} width={8} height={6} rx={1} fill="none" stroke="#5E4630" strokeWidth={1.4} />
        </>
      )}
      {pocketArt(spec.pocket ?? "none", spec.shape)}
      {frontArt(spec.front ?? "none", spec.accent, spec.shape)}
      {collarArt(spec.collar, spec.fill, spec.accent, spec.shape)}
      {spec.collar === "hood" || spec.collar === "furhood" ? (
        <path d={`M45 ${(spec.shape === "coat" ? 7 : spec.shape === "jacket" ? 9 : 11) + 11} V${(spec.shape === "coat" ? 7 : spec.shape === "jacket" ? 9 : 11) + 22} M55 ${(spec.shape === "coat" ? 7 : spec.shape === "jacket" ? 9 : 11) + 11} V${(spec.shape === "coat" ? 7 : spec.shape === "jacket" ? 9 : 11) + 22}`} stroke="#FFFBF4" strokeWidth={1.5} strokeLinecap="round" />
      ) : null}
    </>
  );
};

// ---------- Bottoms ----------

const Pants = ({ spec, short, uid }: { spec: BottomSpec; short: boolean; uid: string }) => {
  const clip = `clip-${uid}`;
  let d: string;
  if (short) d = spec.cut === "cargo" ? "M22 22 H78 L84 74 H55 L50 44 L45 74 H16 Z" : "M22 22 H78 L83 70 H55 L50 44 L45 70 H17 Z";
  else if (spec.cut === "jogger") d = "M28 4 H72 L74 88 Q70 94 62 94 H57 L50 32 L43 94 H38 Q30 94 26 88 Z";
  else if (spec.cut === "flare") d = "M30 4 H70 L82 96 H58 L50 32 L42 96 H18 Z";
  else d = "M28 4 H72 L77 96 H57 L50 32 L43 96 H23 Z";
  const top = short ? 22 : 4;
  const band = short ? 30 : 11;
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={spec.fill} {...s} />
      {spec.pattern === "cord" && (
        <g clipPath={`url(#${clip})`}>
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M${12 + i * 3} 0V100`} stroke={SHADE} strokeWidth={0.8} />
          ))}
        </g>
      )}
      <path d={`M${short ? 22 : 28} ${top} H${short ? 78 : 72} V${band} H${short ? 22 : 28}Z`} fill={spec.accent} />
      {spec.cut === "straight" && !spec.stripe && (
        <path d={`M${short ? 28 : 33} ${band} Q${short ? 33 : 37} ${band + 9} ${short ? 26 : 31} ${band + 13} M${short ? 72 : 67} ${band} Q${short ? 67 : 63} ${band + 9} ${short ? 74 : 69} ${band + 13}`} fill="none" stroke={LIGHT} strokeWidth={1.4} />
      )}
      {spec.cut === "chino" && !short && <path d="M38 12 L35 95 M62 12 L65 95" stroke={SHADE} strokeWidth={1} />}
      {spec.cut === "chino" && <path d={`M${short ? 26 : 31} ${band + 1} L${short ? 31 : 36} ${band + 8} M${short ? 74 : 69} ${band + 1} L${short ? 69 : 64} ${band + 8}`} stroke={SHADE} strokeWidth={1.4} />}
      {spec.cut === "cargo" && (
        <>
          <rect x={short ? 18 : 25} y={short ? 44 : 46} width={12} height={14} rx={1.5} fill={spec.accent} stroke={SHADE} strokeWidth={1} />
          <rect x={short ? 70 : 63} y={short ? 44 : 46} width={12} height={14} rx={1.5} fill={spec.accent} stroke={SHADE} strokeWidth={1} />
        </>
      )}
      {spec.cut === "jogger" && <path d="M27 86 H44 M56 86 H73" stroke={SHADE} strokeWidth={5} />}
      {spec.stripe && <path d={short ? "M20 32 L18 68 M80 32 L82 68" : "M29 12 L25 88 M71 12 L75 88"} stroke="#FFFBF4" strokeWidth={2.2} />}
      <path d={`M50 ${band} V${short ? 42 : 30}`} stroke={LIGHT} strokeWidth={1.2} />
    </>
  );
};

// ---------- Shoes ----------

const Shoe = ({ spec }: { spec: ShoeSpec }) => {
  const { cut, fill, accent } = spec;
  // Top-down pairs
  const pair = (draw: (x: number) => ReactNode, tilt = 8) =>
    [30, 68].map((x, i) => (
      <g key={x} transform={`rotate(${i ? tilt : -tilt} ${x} 50)`}>
        {draw(x)}
      </g>
    ));
  // Side-view pairs for boots
  const sidePair = (draw: () => ReactNode) =>
    [0, 1].map((i) => (
      <g key={i} transform={`translate(${i * 8} ${i * 14})`}>
        {draw()}
      </g>
    ));
  const sole = (x: number) => `M${x - 13} 30 Q${x - 13} 10 ${x} 10 Q${x + 13} 10 ${x + 13} 30 L${x + 12} 80 Q${x} 92 ${x - 12} 80 Z`;

  switch (cut) {
    case "classic":
    case "running":
    case "trail":
      return (
        <>
          {pair((x) => (
            <>
              <path d={sole(x)} fill={fill} {...s} />
              <path d={`M${x - 7} 34 Q${x} 26 ${x + 7} 34 V62 Q${x} 68 ${x - 7} 62Z`} fill="rgba(0,0,0,0.08)" />
              {[38, 45, 52].map((y) => (
                <path key={y} d={`M${x - 6} ${y} L${x + 6} ${y + 3} M${x + 6} ${y} L${x - 6} ${y + 3}`} stroke={accent} strokeWidth={1.4} />
              ))}
              {cut !== "classic" && <path d={`M${x - 12} 64 Q${x} 58 ${x + 12} 70`} fill="none" stroke={accent} strokeWidth={3} />}
              {cut === "trail" && <path d={sole(x)} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={3} strokeDasharray="3 3" />}
            </>
          ))}
        </>
      );
    case "loafer":
      return (
        <>
          {pair((x) => (
            <>
              <path d={sole(x)} fill={fill} {...s} />
              <path d={`M${x - 9} 52 Q${x} 44 ${x + 9} 52`} fill="none" stroke={accent} strokeWidth={3} />
              <rect x={x - 5} y={46} width={10} height={4} rx={2} fill={accent} />
              <path d={`M${x - 9} 60 Q${x} 74 ${x + 9} 60 Z`} fill="rgba(0,0,0,0.25)" />
            </>
          ))}
        </>
      );
    case "hightop":
      return (
        <>
          {sidePair(() => (
            <>
              <path d="M22 14 H46 V56 Q52 60 60 62 L78 66 Q86 68 86 76 V80 H20 V18 Z" fill={fill} {...s} />
              <path d="M18 74 H86 V80 H18Z" fill={accent} {...s} />
              <path d="M62 64 Q80 66 84 74 H60Z" fill={accent} />
              <circle cx={30} cy={40} r={4} fill={accent} />
              {[24, 32, 40, 48].map((y) => (
                <path key={y} d={`M42 ${y} L50 ${y + 3}`} stroke={accent} strokeWidth={1.4} />
              ))}
            </>
          ))}
        </>
      );
    case "flip":
    case "slide":
    case "sandal":
      return (
        <>
          {pair(
            (x) => (
              <>
                <path d={`M${x - 11} 26 Q${x - 12} 8 ${x} 8 Q${x + 12} 8 ${x + 11} 26 L${x + 10} 80 Q${x} 94 ${x - 10} 80 Z`} fill={fill} {...s} />
                {cut === "flip" && <path d={`M${x} 22 L${x - 11} 46 M${x} 22 L${x + 11} 46`} stroke={accent} strokeWidth={3.5} strokeLinecap="round" />}
                {cut === "slide" && <rect x={x - 12} y={20} width={24} height={20} rx={6} fill={accent} opacity={0.9} />}
                {cut === "sandal" && (
                  <path d={`M${x - 11} 26 H${x + 11} M${x - 11} 40 H${x + 11} M${x - 10} 66 H${x + 10}`} stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
                )}
              </>
            ),
            7
          )}
        </>
      );
    case "boot":
    case "chelsea":
    case "desert":
    case "hiking":
    case "rubber":
      return (
        <>
          {sidePair(() => (
            <>
              <path
                d={cut === "desert" ? "M22 26 H44 V54 Q50 58 58 60 L76 64 Q84 66 84 74 V78 H18 V30 Z" : "M20 10 H44 V52 Q44 58 52 60 L76 64 Q84 66 84 74 V78 H18 V14 Z"}
                fill={fill}
                {...s}
              />
              <path d="M18 72 H84" stroke={accent} strokeWidth={cut === "hiking" || cut === "rubber" ? 7 : 5} />
              {cut === "chelsea" && <path d="M30 14 Q34 34 30 52" fill="none" stroke={accent} strokeWidth={5} />}
              {cut === "hiking" &&
                [18, 28, 38, 48].map((y) => <path key={y} d={`M40 ${y} L48 ${y + 3}`} stroke={accent} strokeWidth={1.6} />)}
              {cut === "desert" && [34, 42, 50].map((y) => <circle key={y} cx={42} cy={y} r={1.4} fill={accent} />)}
              {cut === "boot" && <path d="M20 18 H44" stroke="rgba(0,0,0,0.2)" strokeWidth={4} />}
            </>
          ))}
        </>
      );
  }
};

const isTop = (spec: Spec): spec is TopSpec => "shape" in spec;
const isBottom = (spec: Spec): spec is BottomSpec => "cut" in spec && !("collar" in spec) && ["straight", "jogger", "flare", "cargo", "chino"].includes((spec as BottomSpec).cut);

/** The drawing for one clothing item in a given style */
export const garmentArt = (kind: ItemKind, style: Style, uid: string): ReactNode => {
  const spec = STYLE_SPECS[style][kind];
  if (isTop(spec)) return <Top spec={spec} uid={uid} />;
  if (isBottom(spec)) return <Pants spec={spec} short={kind === "shorts"} uid={uid} />;
  return <Shoe spec={spec as ShoeSpec} />;
};

import { ReactNode } from "react";
import { ItemKind, Style } from "../lib/styles";

/*
 * Flat-lay clothing illustrations, drawn top-down on a 100×100 box.
 *
 * One light source from the top left. Every garment gets a body gradient, a fabric texture
 * (knit grain, denim twill, fleece), soft folds, seams and stitching in its own shade, and an
 * outline in a darker tone of its own color. The five styles share one renderer and differ only
 * in their specs (shape, colors, collar, front, pattern, pockets), so they stay consistent.
 */

// ---------- Color helpers ----------

const toRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
const lighten = (c: string, t: number) => mix(c, "#ffffff", t);
const darken = (c: string, t: number) => mix(c, "#1a1410", t);
const isLight = (c: string) => {
  const [r, g, b] = toRgb(c);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
};
/** Thread color for stitching: a lighter tone on dark fabric, a darker one on light fabric */
const thread = (c: string) => (isLight(c) ? darken(c, 0.28) : lighten(c, 0.38));

// ---------- Shared filters and textures (rendered once by GarmentDefs) ----------

export const GarmentDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      {/* Soft fold shadows */}
      <filter id="g-soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      <filter id="g-softer" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      {/* Knit / jersey grain: fine speckle */}
      <filter id="g-knit" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 -0.55" />
      </filter>
      {/* Denim twill: stretched noise, rotated by the caller */}
      <filter id="g-twill" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4 0.12" numOctaves="2" seed="7" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.8 0 0 0 -0.7" />
      </filter>
      {/* Fleece / wool: soft cloudy texture */}
      <filter id="g-fleece" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 -0.45" />
      </filter>
      {/* Contact shadow under each item */}
      <filter id="lift" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="1.5" dy="3" stdDeviation="2.8" floodColor="#2A1F17" floodOpacity="0.2" />
        <feDropShadow dx="0.4" dy="0.8" stdDeviation="0.6" floodColor="#2A1F17" floodOpacity="0.18" />
      </filter>
    </defs>
  </svg>
);

type Texture = "knit" | "twill" | "fleece" | "smooth";

/** Fill a shape with a lit gradient and a fabric texture, clipped to the shape */
const Fabric = ({ d, fill, uid, texture, textureOpacity = 0.16 }: { d: string; fill: string; uid: string; texture: Texture; textureOpacity?: number }) => {
  const g = `g-${uid}`;
  const clip = `c-${uid}`;
  return (
    <>
      <defs>
        <linearGradient id={g} x1="0.1" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={lighten(fill, 0.16)} />
          <stop offset="0.5" stopColor={fill} />
          <stop offset="1" stopColor={darken(fill, 0.14)} />
        </linearGradient>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={`url(#${g})`} />
      {texture !== "smooth" && (
        // Pale fabrics show grain much more, so it's toned down there
        <g clipPath={`url(#${clip})`} opacity={isLight(fill) ? textureOpacity * 0.45 : textureOpacity}>
          <rect
            x="-20"
            y="-20"
            width="140"
            height="140"
            filter={`url(#g-${texture})`}
            transform={texture === "twill" ? "rotate(-35 50 50)" : undefined}
          />
        </g>
      )}
    </>
  );
};

/** Outline in a darker shade of the garment's own color */
const Outline = ({ d, fill }: { d: string; fill: string }) => (
  <path d={d} fill="none" stroke={darken(fill, 0.32)} strokeWidth={0.9} strokeLinejoin="round" opacity={0.85} />
);

/** Content clipped to a garment's shape (for folds, patterns and highlights) */
const Inside = ({ uid, children }: { uid: string; children: ReactNode }) => <g clipPath={`url(#c-${uid})`}>{children}</g>;

const Stitch = ({ d, color, width = 0.7 }: { d: string; color: string; width?: number }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="1.6 1.3" strokeLinecap="round" opacity={0.9} />
);

// ---------- Silhouettes ----------

const SHAPES = {
  tank: "M37 10 Q38.5 23 50 24 Q61.5 23 63 10 L67.5 10 Q66.5 25 73 33 Q71.8 60 72.3 88.5 Q50 91.5 27.7 88.5 Q28.2 60 27 33 Q33.5 25 32.5 10 Z",
  tee: "M38 12 Q50 21 62 12 L74 15.5 Q81.5 19.5 88.5 29.5 L80.5 42.5 Q75.5 39.5 70.8 37.5 Q69.6 62 70.3 88.5 Q50 91.5 29.7 88.5 Q30.4 62 29.2 37.5 Q24.5 39.5 19.5 42.5 L11.5 29.5 Q18.5 19.5 26 15.5 Z",
  long: "M38 12 Q50 21 62 12 L74 15.5 Q82 20 85 32 L92 70.5 L83 74 L76.5 46.5 Q73.5 41.5 70.8 38.5 Q69.6 63 70.3 88.5 Q50 91.5 29.7 88.5 Q30.4 63 29.2 38.5 Q26.5 41.5 23.5 46.5 L17 74 L8 70.5 L15 32 Q18 20 26 15.5 Z",
  jacket: "M38.5 10 Q50 15.5 61.5 10 L75 13.5 Q84 18 87.5 31 L94.5 72 L84.5 75.8 L77.3 47.5 Q74.5 42.5 71.8 39.5 L72.3 91 Q50 93.5 27.7 91 L28.2 39.5 Q25.5 42.5 22.7 47.5 L15.5 75.8 L5.5 72 L12.5 31 Q16 18 25 13.5 Z",
  coat: "M38.5 8 Q50 13.5 61.5 8 L75 11.5 Q84 16 87.5 29 L94.5 72 L84.5 75.8 L77.3 46 Q74.5 41 71.8 38 L74 96.5 Q50 99 26 96.5 L28.2 38 Q25.5 41 22.7 46 L15.5 75.8 L5.5 72 L12.5 29 Q16 16 25 11.5 Z",
};
type Shape = keyof typeof SHAPES;

const NECK_Y: Record<Shape, number> = { tank: 10, tee: 12, long: 12, jacket: 10, coat: 8 };
const HEM_Y: Record<Shape, number> = { tank: 89, tee: 89, long: 89, jacket: 91.5, coat: 97 };

// ---------- Specs ----------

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
  texture?: Texture;
}

type PantsCut = "straight" | "jogger" | "flare" | "cargo" | "chino";
interface BottomSpec {
  fill: string;
  accent: string;
  cut: PantsCut;
  pattern?: "none" | "cord";
  stripe?: boolean;
  texture?: Texture;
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
    tank: { shape: "tank", fill: "#F7F2E8", accent: "#E4DCCD", collar: "crew", texture: "knit" },
    tee: { shape: "tee", fill: "#F7F2E8", accent: "#E4DCCD", collar: "crew", texture: "knit" },
    long: { shape: "long", fill: "#F7F2E8", accent: "#E4DCCD", collar: "crew", cuffs: true, texture: "knit" },
    overshirt: { shape: "long", fill: "#B5543A", accent: "#3B2A26", collar: "shirt", front: "buttons", pattern: "check", pocket: "chest", cuffs: true },
    sweater: { shape: "long", fill: "#D9A441", accent: "#C2902F", collar: "hood", pocket: "kangaroo", cuffs: true, texture: "fleece" },
    windbreaker: { shape: "jacket", fill: "#3A9AA0", accent: "#2F7F84", collar: "hood", front: "zip" },
    jacket: { shape: "jacket", fill: "#5C7FA8", accent: "#46668C", collar: "shirt", front: "buttons", pocket: "chest", texture: "twill" },
    raincoat: { shape: "coat", fill: "#F2C230", accent: "#D9A400", collar: "hood", front: "snaps" },
    coat: { shape: "coat", fill: "#5E6B3A", accent: "#4D5930", collar: "furhood", front: "zip", pocket: "patch" },
    pants: { fill: "#3E5C7A", accent: "#34506B", cut: "straight", texture: "twill" },
    shorts: { fill: "#4A6B8C", accent: "#3E5C7A", cut: "straight", texture: "twill" },
    sneakers: { cut: "classic", fill: "#F4EFE6", accent: "#9B3354" },
    flipflops: { cut: "flip", fill: "#9B3354", accent: "#F4EFE6" },
    boots: { cut: "boot", fill: "#8A5C36", accent: "#4B3220" },
    bootsWet: { cut: "boot", fill: "#8A5C36", accent: "#4B3220" },
  },
  sporty: {
    tank: { shape: "tank", fill: "#2FA4A9", accent: "#1F7F84", collar: "crew", pattern: "panel" },
    tee: { shape: "tee", fill: "#2FA4A9", accent: "#1F7F84", collar: "crew", pattern: "panel" },
    long: { shape: "long", fill: "#2B3A55", accent: "#2FA4A9", collar: "crew", pattern: "panel", cuffs: true },
    overshirt: { shape: "long", fill: "#A7C7D9", accent: "#7FA9C0", collar: "stand", front: "halfzip", texture: "knit" },
    sweater: { shape: "long", fill: "#25282E", accent: "#FFFBF4", collar: "stand", front: "zip", sleeveStripes: true, cuffs: true },
    windbreaker: { shape: "jacket", fill: "#F07A3A", accent: "#C95E24", collar: "hood", front: "zip" },
    jacket: { shape: "jacket", fill: "#3F6E8C", accent: "#2E5570", collar: "stand", front: "zip", pocket: "welt" },
    raincoat: { shape: "jacket", fill: "#B9D34A", accent: "#94AC33", collar: "hood", front: "zip" },
    coat: { shape: "jacket", fill: "#2A2D33", accent: "#3A3E45", collar: "stand", front: "zip", pattern: "quilt" },
    pants: { fill: "#6B6F78", accent: "#55595F", cut: "jogger", stripe: true, texture: "fleece" },
    shorts: { fill: "#2A2D33", accent: "#3A3E45", cut: "straight", stripe: true },
    sneakers: { cut: "running", fill: "#F4EFE6", accent: "#F07A3A" },
    flipflops: { cut: "slide", fill: "#2A2D33", accent: "#F4EFE6" },
    boots: { cut: "trail", fill: "#6B6F78", accent: "#F07A3A" },
    bootsWet: { cut: "trail", fill: "#3F4651", accent: "#F07A3A" },
  },
  smart: {
    tank: { shape: "tank", fill: "#EDE4D3", accent: "#D8CBB3", collar: "crew", texture: "knit" },
    tee: { shape: "tee", fill: "#2E3F5C", accent: "#22304A", collar: "polo", front: "buttons", texture: "knit" },
    long: { shape: "long", fill: "#CFE0F2", accent: "#B4CCE6", collar: "shirt", front: "buttons", cuffs: true },
    overshirt: { shape: "long", fill: "#D8CBB3", accent: "#BFAF92", collar: "v", front: "buttons", cuffs: true, pocket: "welt", texture: "knit" },
    sweater: { shape: "long", fill: "#7A2E3B", accent: "#5E222D", collar: "v", cuffs: true, pattern: "rib", texture: "knit" },
    windbreaker: { shape: "jacket", fill: "#C2A878", accent: "#A88F60", collar: "stand", front: "zip", pocket: "welt" },
    jacket: { shape: "jacket", fill: "#3C4250", accent: "#2C313C", collar: "lapel", front: "buttons", pocket: "welt", texture: "fleece" },
    raincoat: { shape: "coat", fill: "#C9A877", accent: "#A9895A", collar: "lapel", front: "double", belt: true },
    coat: { shape: "coat", fill: "#B98A57", accent: "#97703F", collar: "lapel", front: "buttons", pocket: "welt", texture: "fleece" },
    pants: { fill: "#C2A878", accent: "#A88F60", cut: "chino" },
    shorts: { fill: "#C2A878", accent: "#A88F60", cut: "chino" },
    sneakers: { cut: "loafer", fill: "#6B4A2E", accent: "#4B3220" },
    flipflops: { cut: "sandal", fill: "#7A5232", accent: "#4B3220" },
    boots: { cut: "chelsea", fill: "#4B3220", accent: "#2A1F17" },
    bootsWet: { cut: "chelsea", fill: "#3B2A1C", accent: "#2A1F17" },
  },
  vintage: {
    tank: { shape: "tank", fill: "#F4EAD5", accent: "#DCCCAA", collar: "crew", pattern: "rib", texture: "knit" },
    tee: { shape: "tee", fill: "#F4EAD5", accent: "#2E4A7A", collar: "crew", pattern: "stripes", texture: "knit" },
    long: { shape: "long", fill: "#F4EAD5", accent: "#B5543A", collar: "crew", pattern: "stripes", texture: "knit" },
    overshirt: { shape: "tee", fill: "#9FCFB8", accent: "#F4EAD5", collar: "shirt", front: "buttons", pattern: "panel" },
    sweater: { shape: "long", fill: "#EFE3C8", accent: "#D3C29E", collar: "crew", pattern: "cable", cuffs: true, texture: "knit" },
    windbreaker: { shape: "jacket", fill: "#2A2D35", accent: "#F4EAD5", collar: "shirt", front: "snaps" },
    jacket: { shape: "jacket", fill: "#A65A2E", accent: "#864520", collar: "shirt", front: "buttons", pattern: "cord", pocket: "patch" },
    raincoat: { shape: "coat", fill: "#B9A57A", accent: "#9A875D", collar: "shirt", front: "buttons" },
    coat: { shape: "coat", fill: "#B98A57", accent: "#5E3A1E", collar: "hood", front: "toggles", pocket: "patch", texture: "fleece" },
    pants: { fill: "#7A4E2D", accent: "#5E3A1E", cut: "flare", pattern: "cord" },
    shorts: { fill: "#C9A66B", accent: "#A88850", cut: "chino" },
    sneakers: { cut: "hightop", fill: "#B5543A", accent: "#F4EAD5" },
    flipflops: { cut: "sandal", fill: "#A65A2E", accent: "#5E3A1E" },
    boots: { cut: "desert", fill: "#C9A66B", accent: "#7A5232" },
    bootsWet: { cut: "rubber", fill: "#5E6B3A", accent: "#3E4626" },
  },
  outdoor: {
    tank: { shape: "tank", fill: "#8A9A7B", accent: "#6F7F61", collar: "crew", texture: "knit" },
    tee: { shape: "tee", fill: "#8A9A7B", accent: "#6F7F61", collar: "crew", texture: "knit" },
    long: { shape: "long", fill: "#3F4651", accent: "#2E343D", collar: "stand", front: "halfzip", cuffs: true, texture: "knit" },
    overshirt: { shape: "long", fill: "#E8B04A", accent: "#C88F2C", collar: "stand", front: "halfzip", pocket: "chest", texture: "fleece" },
    sweater: { shape: "long", fill: "#E07A3A", accent: "#B85E24", collar: "stand", front: "zip", pocket: "chest", cuffs: true, texture: "fleece" },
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

const Pattern = ({ p, fill, accent }: { p: Pattern; fill: string; accent: string }) => {
  switch (p) {
    case "stripes":
      return (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="-5" y={20 + i * 8.5} width="110" height="3.6" fill={accent} opacity={0.88} />
          ))}
        </>
      );
    case "check":
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <rect x={i * 12 - 2} y="-5" width="5" height="110" fill={darken(fill, 0.35)} opacity={0.35} />
              <rect x="-5" y={i * 12 + 2} width="110" height="5" fill={darken(fill, 0.35)} opacity={0.35} />
              <rect x={i * 12 + 6} y="-5" width="1" height="110" fill="#F2E6D8" opacity={0.35} />
              <rect x="-5" y={i * 12 + 10} width="110" height="1" fill="#F2E6D8" opacity={0.35} />
            </g>
          ))}
        </>
      );
    case "cord":
      return (
        <>
          {Array.from({ length: 34 }, (_, i) => (
            <g key={i}>
              <rect x={i * 3} y="-5" width="1.2" height="110" fill={darken(fill, 0.22)} opacity={0.55} />
              <rect x={i * 3 + 1.4} y="-5" width="0.6" height="110" fill={lighten(fill, 0.25)} opacity={0.45} />
            </g>
          ))}
        </>
      );
    case "rib":
      return (
        <>
          {Array.from({ length: 26 }, (_, i) => (
            <rect key={i} x={i * 4} y="-5" width="1.3" height="110" fill={darken(fill, 0.18)} opacity={0.4} />
          ))}
        </>
      );
    case "quilt":
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => {
            const y = 22 + i * 9;
            return (
              <g key={i}>
                <path d={`M-5 ${y} Q50 ${y + 3} 105 ${y}`} fill="none" stroke={darken(fill, 0.4)} strokeWidth="1" />
                <path d={`M-5 ${y - 5} Q50 ${y - 1.5} 105 ${y - 5}`} fill="none" stroke={lighten(fill, 0.22)} strokeWidth="2.6" opacity={0.45} filter="url(#g-soft)" />
              </g>
            );
          })}
        </>
      );
    case "cable":
      return (
        <>
          {[35, 50, 65].map((x) => {
            let d = `M${x - 3} 18`;
            let e = `M${x + 3} 18`;
            for (let y = 18; y < 96; y += 7) {
              d += ` C${x - 3} ${y + 3} ${x + 3} ${y + 4} ${x + 3} ${y + 7}`;
              e += ` C${x + 3} ${y + 3} ${x - 3} ${y + 4} ${x - 3} ${y + 7}`;
            }
            return (
              <g key={x}>
                <path d={d} fill="none" stroke={darken(fill, 0.25)} strokeWidth="2.2" opacity={0.6} />
                <path d={e} fill="none" stroke={lighten(fill, 0.3)} strokeWidth="1.6" opacity={0.7} />
              </g>
            );
          })}
          {[27, 42, 58, 73].map((x) => (
            <rect key={x} x={x} y="15" width="1" height="85" fill={darken(fill, 0.2)} opacity={0.45} />
          ))}
        </>
      );
    case "panel":
      return (
        <>
          <path d="M-5 -5 H37 Q35 50 37 105 H-5Z" fill={accent} opacity={0.75} />
          <path d="M105 -5 H63 Q65 50 63 105 H105Z" fill={accent} opacity={0.75} />
        </>
      );
    default:
      return null;
  }
};

const Top = ({ spec, uid }: { spec: TopSpec; uid: string }) => {
  const { shape, fill, accent, collar } = spec;
  const d = SHAPES[shape];
  const ny = NECK_Y[shape];
  const hem = HEM_Y[shape];
  const long = shape !== "tee" && shape !== "tank";
  const sleeveless = shape === "tank";
  const st = thread(fill);
  const hooded = collar === "hood" || collar === "furhood";
  const texture = spec.texture ?? "smooth";

  return (
    <>
      {/* Hood lies flat behind the neck */}
      {hooded && (
        <>
          <path d={`M35 ${ny + 4} Q34 ${ny - 13} 50 ${ny - 14} Q66 ${ny - 13} 65 ${ny + 4} Q58 ${ny + 10} 50 ${ny + 10} Q42 ${ny + 10} 35 ${ny + 4}Z`} fill={darken(spec.accent, 0.05)} />
          <path d={`M39 ${ny + 3} Q39 ${ny - 8} 50 ${ny - 9} Q61 ${ny - 8} 61 ${ny + 3}`} fill="none" stroke={darken(accent, 0.3)} strokeWidth="0.8" opacity={0.6} />
          {collar === "furhood" && (
            <path d={`M35.5 ${ny + 3} Q34.5 ${ny - 12} 50 ${ny - 13} Q65.5 ${ny - 12} 64.5 ${ny + 3}`} fill="none" stroke="#E2D6C0" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="0.8 1.6" />
          )}
        </>
      )}

      <Fabric d={d} fill={fill} uid={uid} texture={texture} textureOpacity={texture === "fleece" ? 0.13 : 0.15} />

      <Inside uid={uid}>
        <Pattern p={spec.pattern ?? "none"} fill={fill} accent={accent} />

        {/* Folds: light catches the shoulders, sleeves crease near the body, the hem ripples */}
        <path d={`M30 ${ny + 6} Q50 ${ny + 2} 70 ${ny + 6}`} fill="none" stroke={lighten(fill, 0.35)} strokeWidth="3" opacity={0.35} filter="url(#g-soft)" />
        {!sleeveless &&
          (long ? (
            <>
              <path d="M25 40 Q22 58 19 70" fill="none" stroke={darken(fill, 0.3)} strokeWidth="2.4" opacity={0.35} filter="url(#g-soft)" />
              <path d="M75 40 Q78 58 81 70" fill="none" stroke={darken(fill, 0.3)} strokeWidth="2.4" opacity={0.35} filter="url(#g-soft)" />
            </>
          ) : (
            <>
              <path d="M24 30 Q22 34 22 38" fill="none" stroke={darken(fill, 0.3)} strokeWidth="2" opacity={0.3} filter="url(#g-soft)" />
              <path d="M76 30 Q78 34 78 38" fill="none" stroke={darken(fill, 0.3)} strokeWidth="2" opacity={0.3} filter="url(#g-soft)" />
            </>
          ))}
        <path d={`M38 ${hem - 18} Q42 ${hem - 8} 40 ${hem}`} fill="none" stroke={darken(fill, 0.28)} strokeWidth="2.6" opacity={0.28} filter="url(#g-soft)" />
        <path d={`M60 ${hem - 22} Q57 ${hem - 10} 61 ${hem}`} fill="none" stroke={darken(fill, 0.28)} strokeWidth="2.2" opacity={0.22} filter="url(#g-soft)" />
        <path d={`M44 ${hem - 30} Q50 ${hem - 14} 47 ${hem - 2}`} fill="none" stroke={lighten(fill, 0.3)} strokeWidth="2" opacity={0.3} filter="url(#g-soft)" />
        {/* Side shading */}
        <path d={`M71 36 L72 ${hem} L80 ${hem} L80 36Z`} fill={darken(fill, 0.25)} opacity={0.18} filter="url(#g-softer)" />

        {/* Sleeve stripes (track jacket) */}
        {spec.sleeveStripes && long && (
          <>
            <path d="M24.5 20 L13 71 M27.5 21 L16 72.5" stroke={accent} strokeWidth="1.6" />
            <path d="M75.5 20 L87 71 M72.5 21 L84 72.5" stroke={accent} strokeWidth="1.6" />
          </>
        )}

        {/* Ribbed cuffs and hem band */}
        {spec.cuffs && long && (
          <>
            <path d="M8 70.5 L17 74 L18.2 68.6 L9.3 65.2Z" fill={darken(fill, 0.14)} />
            <path d="M92 70.5 L83 74 L81.8 68.6 L90.7 65.2Z" fill={darken(fill, 0.14)} />
            <path d={`M28 ${hem - 6} Q50 ${hem - 4} 72 ${hem - 6} L72 ${hem + 2} L28 ${hem + 2}Z`} fill={darken(fill, 0.12)} />
            {Array.from({ length: 16 }, (_, i) => (
              <rect key={i} x={30 + i * 2.7} y={hem - 5.5} width="0.7" height="6" fill={darken(fill, 0.3)} opacity={0.45} />
            ))}
          </>
        )}

        {/* Belt (trench) */}
        {spec.belt && (
          <>
            <path d="M26 55 Q50 57.5 74 55 L74 60 Q50 62.5 26 60Z" fill={darken(fill, 0.08)} />
            <Stitch d="M27 56.3 Q50 58.8 73 56.3" color={st} width={0.5} />
            <rect x="45.5" y="54.6" width="9" height="6.8" rx="1" fill="none" stroke="#6B4E33" strokeWidth="1.3" />
            <path d="M50 58 L58 66 M51.5 58 L55 70" stroke={darken(fill, 0.1)} strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </Inside>

      {/* Seams and stitching */}
      {!sleeveless && (
        <>
          <path d={long ? "M26 15.5 Q27 26 29.2 38.5" : "M26 15.5 Q27.5 27 29.2 37.5"} fill="none" stroke={darken(fill, 0.25)} strokeWidth="0.6" opacity={0.6} />
          <path d={long ? "M74 15.5 Q73 26 70.8 38.5" : "M74 15.5 Q72.5 27 70.8 37.5"} fill="none" stroke={darken(fill, 0.25)} strokeWidth="0.6" opacity={0.6} />
        </>
      )}
      {!spec.cuffs && <Stitch d={`M30.5 ${hem - 2.6} Q50 ${hem + 0.3} 69.5 ${hem - 2.6}`} color={st} />}
      {!long && !sleeveless && (
        <>
          <Stitch d="M13.8 32 L21 41" color={st} width={0.55} />
          <Stitch d="M86.2 32 L79 41" color={st} width={0.55} />
        </>
      )}

      <Pockets p={spec.pocket ?? "none"} shape={shape} fill={fill} />
      <FrontDetail f={spec.front ?? "none"} shape={shape} fill={fill} accent={accent} />
      <CollarDetail c={collar} shape={shape} fill={fill} accent={accent} />

      {/* Drawstrings for hoods */}
      {hooded && (
        <>
          <path d={`M46 ${ny + 9} Q45.5 ${ny + 17} 46.5 ${ny + 23}`} fill="none" stroke="#F4EFE6" strokeWidth="1.1" strokeLinecap="round" />
          <path d={`M54 ${ny + 9} Q54.5 ${ny + 17} 53.5 ${ny + 23}`} fill="none" stroke="#F4EFE6" strokeWidth="1.1" strokeLinecap="round" />
          <rect x="45.6" y={ny + 22.5} width="1.8" height="2.6" rx="0.6" fill="#D8CBB3" />
          <rect x="52.6" y={ny + 22.5} width="1.8" height="2.6" rx="0.6" fill="#D8CBB3" />
        </>
      )}

      <Outline d={d} fill={fill} />
    </>
  );
};

const CollarDetail = ({ c, shape, fill, accent }: { c: Collar; shape: Shape; fill: string; accent: string }) => {
  const y = NECK_Y[shape];
  const edge = darken(fill, 0.32);
  switch (c) {
    case "crew":
      return (
        <>
          <path d={`M38 ${y} Q50 ${y + 9} 62 ${y} Q50 ${y + 12.5} 38 ${y}Z`} fill={darken(fill, 0.1)} />
          <path d={`M38 ${y} Q50 ${y + 9} 62 ${y}`} fill="none" stroke={edge} strokeWidth="0.8" />
          <path d={`M37 ${y + 1.5} Q50 ${y + 12.5} 63 ${y + 1.5}`} fill="none" stroke={edge} strokeWidth="0.5" opacity={0.5} />
          <path d={`M40 ${y - 0.5} Q50 ${y + 4} 60 ${y - 0.5}`} fill={darken(fill, 0.35)} opacity={0.55} />
        </>
      );
    case "v":
      return (
        <>
          <path d={`M38 ${y} L50 ${y + 18} L62 ${y} L58 ${y} L50 ${y + 13} L42 ${y}Z`} fill={darken(fill, 0.12)} stroke={edge} strokeWidth="0.6" />
          <path d={`M42 ${y} L50 ${y + 13} L58 ${y}`} fill={darken(fill, 0.4)} opacity={0.6} />
        </>
      );
    case "polo":
      return (
        <>
          <path d={`M40 ${y - 1} Q50 ${y + 4} 60 ${y - 1}`} fill={darken(fill, 0.35)} opacity={0.6} />
          <path d={`M39 ${y} L46 ${y + 10} L50 ${y + 4} L54 ${y + 10} L61 ${y} Q50 ${y + 3} 39 ${y}Z`} fill={lighten(fill, 0.05)} stroke={edge} strokeWidth="0.6" />
          <path d={`M48 ${y + 5} H52 V${y + 20} H48Z`} fill={darken(fill, 0.06)} stroke={edge} strokeWidth="0.5" />
          <circle cx="50" cy={y + 11} r="0.95" fill="#F2E6D8" />
          <circle cx="50" cy={y + 16} r="0.95" fill="#F2E6D8" />
        </>
      );
    case "shirt":
      return (
        <>
          <path d={`M40 ${y - 1} Q50 ${y + 4} 60 ${y - 1}`} fill={darken(fill, 0.4)} opacity={0.55} />
          <path d={`M39.5 ${y} L35.5 ${y + 10.5} L46 ${y + 12} L50 ${y + 4} Z`} fill={lighten(fill, 0.08)} stroke={edge} strokeWidth="0.6" />
          <path d={`M60.5 ${y} L64.5 ${y + 10.5} L54 ${y + 12} L50 ${y + 4} Z`} fill={lighten(fill, 0.04)} stroke={edge} strokeWidth="0.6" />
          <Stitch d={`M38 ${y + 2} L35.3 ${y + 9.5}`} color={thread(fill)} width={0.45} />
          <Stitch d={`M62 ${y + 2} L64.7 ${y + 9.5}`} color={thread(fill)} width={0.45} />
        </>
      );
    case "stand":
      return (
        <>
          <path d={`M40 ${y - 2} Q50 ${y + 1} 60 ${y - 2} L61 ${y + 3} Q50 ${y + 7} 39 ${y + 3}Z`} fill={lighten(accent, 0.05)} stroke={edge} strokeWidth="0.6" />
          <Stitch d={`M40.5 ${y + 1.5} Q50 ${y + 5} 59.5 ${y + 1.5}`} color={thread(accent)} width={0.45} />
        </>
      );
    case "lapel":
      return (
        <>
          <path d={`M40 ${y - 1} Q50 ${y + 3} 60 ${y - 1}`} fill={darken(fill, 0.4)} opacity={0.55} />
          <path d={`M39.5 ${y} L34 ${y + 13} L40.5 ${y + 15} L44 ${y + 24} L50 ${y + 32} L46 ${y + 10} Z`} fill={darken(fill, 0.06)} stroke={edge} strokeWidth="0.6" />
          <path d={`M60.5 ${y} L66 ${y + 13} L59.5 ${y + 15} L56 ${y + 24} L50 ${y + 32} L54 ${y + 10} Z`} fill={darken(fill, 0.1)} stroke={edge} strokeWidth="0.6" />
          <path d={`M46 ${y + 10} L50 ${y + 32} L54 ${y + 10} Q50 ${y + 7} 46 ${y + 10}Z`} fill={lighten("#E8E0D2", 0)} opacity={0.9} />
          <path d={`M50 ${y + 12} L48.6 ${y + 28} L50 ${y + 31} L51.4 ${y + 28}Z`} fill="#7A2E3B" />
        </>
      );
    default:
      return null;
  }
};

const FrontDetail = ({ f, shape, fill, accent }: { f: Front; shape: Shape; fill: string; accent: string }) => {
  const top = NECK_Y[shape] + (shape === "jacket" || shape === "coat" ? 6 : 8);
  const bottom = HEM_Y[shape] - 1.5;
  const edge = darken(fill, 0.3);
  const button = (cx: number, cy: number, key: number, color = lighten(fill, 0.45)) => (
    <g key={key}>
      <circle cx={cx} cy={cy} r="1.6" fill={color} stroke={darken(color, 0.3)} strokeWidth="0.4" />
      <circle cx={cx - 0.45} cy={cy - 0.4} r="0.25" fill={darken(color, 0.45)} />
      <circle cx={cx + 0.45} cy={cy + 0.4} r="0.25" fill={darken(color, 0.45)} />
    </g>
  );
  switch (f) {
    case "buttons":
      return (
        <>
          <path d={`M48.5 ${top} V${bottom} M51.5 ${top} V${bottom}`} stroke={edge} strokeWidth="0.5" opacity={0.6} />
          {Array.from({ length: 5 }, (_, i) => button(50, top + 5 + i * ((bottom - top - 10) / 4), i))}
        </>
      );
    case "double":
      return <>{[0, 1, 2].map((i) => [button(44, top + 12 + i * 11, i * 2, "#6B4E33"), button(56, top + 12 + i * 11, i * 2 + 1, "#6B4E33")])}</>;
    case "zip":
    case "halfzip": {
      const end = f === "halfzip" ? top + 18 : bottom;
      return (
        <>
          <path d={`M50 ${top - 4} V${end}`} stroke={darken(fill, 0.4)} strokeWidth="1.6" />
          <path d={`M50 ${top - 4} V${end}`} stroke="#C9C2B4" strokeWidth="1" strokeDasharray="0.6 0.6" />
          <path d={`M49 ${top - 3} h2 v4.5 l-1 1.5 l-1 -1.5Z`} fill="#B8B0A0" stroke={darken("#B8B0A0", 0.4)} strokeWidth="0.3" />
          <Stitch d={`M48 ${top - 2} V${end}`} color={thread(fill)} width={0.4} />
          <Stitch d={`M52 ${top - 2} V${end}`} color={thread(fill)} width={0.4} />
        </>
      );
    }
    case "snaps":
      return (
        <>
          <path d={`M50 ${top} V${bottom}`} stroke={edge} strokeWidth="0.6" />
          <path d={`M47 ${top} V${bottom}`} stroke={darken(fill, 0.12)} strokeWidth="4.5" opacity={0.45} />
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i}>
              <circle cx="47" cy={top + 5 + i * ((bottom - top - 10) / 4)} r="1.9" fill={darken(accent, 0.1)} stroke={darken(accent, 0.45)} strokeWidth="0.5" />
              <circle cx="46.6" cy={top + 4.6 + i * ((bottom - top - 10) / 4)} r="0.6" fill={lighten(accent, 0.5)} />
            </g>
          ))}
        </>
      );
    case "toggles":
      return (
        <>
          <path d={`M50 ${top} V${bottom}`} stroke={edge} strokeWidth="0.6" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M41 ${top + 10 + i * 13} H59`} stroke="#3B2A1C" strokeWidth="0.9" />
              <rect x="46" y={top + 8.5 + i * 13} width="8" height="3" rx="1.5" fill="#EFE3C8" stroke="#8A7558" strokeWidth="0.5" />
            </g>
          ))}
        </>
      );
    default:
      return null;
  }
};

const Pockets = ({ p, shape, fill }: { p: Pocket; shape: Shape; fill: string }) => {
  const hem = HEM_Y[shape];
  const edge = darken(fill, 0.3);
  const st = thread(fill);
  switch (p) {
    case "kangaroo":
      return (
        <>
          <path d={`M36 ${hem - 31} H64 L68 ${hem - 15} H32Z`} fill={darken(fill, 0.06)} stroke={edge} strokeWidth="0.6" />
          <path d={`M36 ${hem - 31} L32 ${hem - 15} M64 ${hem - 31} L68 ${hem - 15}`} stroke={darken(fill, 0.35)} strokeWidth="1.1" />
          <Stitch d={`M37 ${hem - 29.5} H63`} color={st} width={0.45} />
          <path d={`M36 ${hem - 15} H64`} stroke={darken(fill, 0.25)} strokeWidth="2" opacity={0.25} filter="url(#g-soft)" />
        </>
      );
    case "patch":
      return (
        <>
          {[31, 55].map((x) => (
            <g key={x}>
              <rect x={x} y={hem - 24} width="14" height="13" rx="1.2" fill={darken(fill, 0.05)} stroke={edge} strokeWidth="0.6" />
              <path d={`M${x - 0.5} ${hem - 24} h15 v4 h-15Z`} fill={darken(fill, 0.1)} stroke={edge} strokeWidth="0.5" />
              <Stitch d={`M${x + 1} ${hem - 18.5} V${hem - 12.5} H${x + 13} V${hem - 18.5}`} color={st} width={0.4} />
            </g>
          ))}
        </>
      );
    case "chest":
      return (
        <>
          <rect x="33" y="27" width="11" height="11" rx="1" fill={darken(fill, 0.05)} stroke={edge} strokeWidth="0.6" />
          <path d="M32.6 27 h11.8 v3.4 h-11.8Z" fill={darken(fill, 0.12)} stroke={edge} strokeWidth="0.5" />
          <Stitch d="M34 31.5 V37 H43 V31.5" color={st} width={0.4} />
        </>
      );
    case "welt":
      return (
        <>
          {[30, 56].map((x) => (
            <g key={x}>
              <path d={`M${x} ${hem - 27} L${x + 14} ${hem - 28}`} stroke={darken(fill, 0.45)} strokeWidth="1.3" strokeLinecap="round" />
              <path d={`M${x} ${hem - 26} L${x + 14} ${hem - 27}`} stroke={lighten(fill, 0.25)} strokeWidth="0.6" opacity={0.7} />
            </g>
          ))}
        </>
      );
    default:
      return null;
  }
};

// ---------- Bottoms ----------

const PANTS_SHAPES: Record<PantsCut, string> = {
  straight: "M27 13 H73 Q75.5 52 77 95.5 L58 96.5 Q55 62 50.5 33 Q46 62 42 96.5 L23 95.5 Q24.5 52 27 13Z",
  chino: "M27 13 H73 Q75 52 76.5 95.5 L58.5 96.5 Q55.5 62 50.5 33 Q45.5 62 41.5 96.5 L23.5 95.5 Q25 52 27 13Z",
  jogger: "M27 13 H73 Q75 50 73.5 88 Q71 93.5 63 93.8 L58 93.8 Q55 62 50.5 33 Q46 62 42 93.8 L37 93.8 Q29 93.5 26.5 88 Q25 50 27 13Z",
  flare: "M28.5 13 H71.5 Q72 52 81 96 L58.5 97 Q55 62 50.5 33 Q46 62 41.5 97 L19 96 Q28 52 28.5 13Z",
  cargo: "M26.5 13 H73.5 Q76 52 77.5 95.5 L58 96.5 Q55 62 50.5 33 Q46 62 42 96.5 L22.5 95.5 Q24 52 26.5 13Z",
};
const SHORTS_SHAPES: Record<PantsCut, string> = {
  straight: "M23 24 H77 Q80.5 45 82.5 67 L56 70 L50.5 46 L44 70 L17.5 67 Q19.5 45 23 24Z",
  chino: "M23 24 H77 Q80 45 82 66 L56.5 69 L50.5 46 L43.5 69 L18 66 Q20 45 23 24Z",
  jogger: "M23 24 H77 Q80.5 45 82.5 67 L56 70 L50.5 46 L44 70 L17.5 67 Q19.5 45 23 24Z",
  flare: "M23 24 H77 Q81 45 84 67 L56 70 L50.5 46 L44 70 L16 67 Q19 45 23 24Z",
  cargo: "M22.5 24 H77.5 Q81 46 83.5 70 L56 73 L50.5 47 L44 73 L16.5 70 Q19 46 22.5 24Z",
};

const Pants = ({ spec, short, uid }: { spec: BottomSpec; short: boolean; uid: string }) => {
  const { fill, cut } = spec;
  const d = (short ? SHORTS_SHAPES : PANTS_SHAPES)[cut];
  const top = short ? 24 : 13;
  const bandTop = top - 7;
  const st = cut === "straight" ? "#D9A441" : thread(fill);
  const edge = darken(fill, 0.32);
  const texture = spec.texture ?? (spec.pattern === "cord" ? "smooth" : "knit");
  const legBottom = short ? 68 : 95.5;
  const band = `M${short ? 23 : 27} ${bandTop} H${short ? 77 : 73} L${short ? 77 : 73} ${top} H${short ? 23 : 27}Z`;

  return (
    <>
      <Fabric d={d} fill={fill} uid={uid} texture={texture} textureOpacity={texture === "twill" ? 0.28 : 0.14} />
      <Inside uid={uid}>
        {spec.pattern === "cord" && <Pattern p="cord" fill={fill} accent={spec.accent} />}
        {/* Leg folds and a lighter crease down each leg */}
        <path d={`M34 ${top + 12} Q36 ${(top + legBottom) / 2} 33 ${legBottom}`} fill="none" stroke={lighten(fill, 0.3)} strokeWidth="3.2" opacity={0.35} filter="url(#g-soft)" />
        <path d={`M66 ${top + 12} Q64 ${(top + legBottom) / 2} 67 ${legBottom}`} fill="none" stroke={lighten(fill, 0.22)} strokeWidth="3" opacity={0.3} filter="url(#g-soft)" />
        {!short && (
          <>
            <path d="M30 60 Q36 62 42 60" fill="none" stroke={darken(fill, 0.3)} strokeWidth="1.8" opacity={0.3} filter="url(#g-soft)" />
            <path d="M58 64 Q64 66 70 64" fill="none" stroke={darken(fill, 0.3)} strokeWidth="1.8" opacity={0.3} filter="url(#g-soft)" />
          </>
        )}
        <path d={`M50.5 ${top + 18} L${short ? 47 : 44} ${legBottom}`} stroke={darken(fill, 0.3)} strokeWidth="2.4" opacity={0.3} filter="url(#g-soft)" />
        {/* Outer seams */}
        <path d={short ? "M21 36 L18.5 66" : "M26 26 L24 94"} stroke={darken(fill, 0.28)} strokeWidth="0.7" opacity={0.7} />
        <path d={short ? "M79 36 L81.5 66" : "M74 26 L76 94"} stroke={darken(fill, 0.28)} strokeWidth="0.7" opacity={0.7} />
        {cut === "chino" && !short && (
          <>
            <path d="M37 16 L33 95" stroke={lighten(fill, 0.3)} strokeWidth="0.8" opacity={0.8} />
            <path d="M63 16 L67 95" stroke={lighten(fill, 0.3)} strokeWidth="0.8" opacity={0.8} />
          </>
        )}
        {cut === "jogger" && !short && (
          <>
            <path d="M25 86 Q34 88 43 86 L42.5 94 Q34 95 26 93Z" fill={darken(fill, 0.12)} />
            <path d="M57 86 Q66 88 75 86 L74 93 Q66 95 58 94Z" fill={darken(fill, 0.12)} />
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={28 + i * 2.6} y="87" width="0.6" height="6" fill={darken(fill, 0.3)} opacity={0.5} />
            ))}
          </>
        )}
        {spec.stripe && (
          <>
            <path d={short ? "M20.5 26 L17.8 66" : "M26.6 14 L23.6 94"} stroke="#F4EFE6" strokeWidth="1.8" />
            <path d={short ? "M79.5 26 L82.2 66" : "M73.4 14 L76.4 94"} stroke="#F4EFE6" strokeWidth="1.8" />
          </>
        )}
        {/* Rolled hems on jeans */}
        {cut === "straight" && !spec.stripe && !short && (
          <>
            <path d="M22.5 90 L42.5 91.2 L42 96.8 L22.8 95.8Z" fill={lighten(fill, 0.12)} />
            <path d="M57.5 91.2 L77.5 90 L77.2 95.8 L58 96.8Z" fill={lighten(fill, 0.12)} />
          </>
        )}
      </Inside>

      {/* Waistband with belt loops */}
      <path d={band} fill={darken(fill, 0.06)} stroke={edge} strokeWidth="0.6" />
      <Stitch d={`M${short ? 24 : 28} ${top - 1.2} H${short ? 76 : 72}`} color={st} width={0.45} />
      {cut !== "jogger" &&
        [short ? 27 : 31, 41, 59, short ? 73 : 69].map((x) => <rect key={x} x={x - 0.9} y={bandTop - 0.6} width="1.8" height="8" rx="0.5" fill={darken(fill, 0.12)} stroke={edge} strokeWidth="0.35" />)}
      {cut === "jogger" && (
        <>
          <path d={`M47 ${top - 2} Q46 ${top + 6} 47.5 ${top + 11}`} fill="none" stroke="#F4EFE6" strokeWidth="0.9" strokeLinecap="round" />
          <path d={`M53 ${top - 2} Q54 ${top + 6} 52.5 ${top + 11}`} fill="none" stroke="#F4EFE6" strokeWidth="0.9" strokeLinecap="round" />
        </>
      )}
      {/* Fly, button and pockets */}
      {cut !== "jogger" && (
        <>
          <circle cx="50" cy={bandTop + 3.5} r="1.3" fill="#B8B0A0" stroke={darken("#B8B0A0", 0.4)} strokeWidth="0.4" />
          <Stitch d={`M52.5 ${top} V${top + 13} Q52.5 ${top + 17} 50 ${top + 18}`} color={st} width={0.5} />
        </>
      )}
      {(cut === "straight" || cut === "flare" || cut === "chino" || cut === "cargo") && (
        <>
          <path d={`M${short ? 25 : 29} ${top} Q${short ? 32 : 35} ${top + 2} ${short ? 34 : 37} ${top + 10}`} fill="none" stroke={edge} strokeWidth="0.7" />
          <path d={`M${short ? 75 : 71} ${top} Q${short ? 68 : 65} ${top + 2} ${short ? 66 : 63} ${top + 10}`} fill="none" stroke={edge} strokeWidth="0.7" />
          <Stitch d={`M${short ? 26 : 30} ${top + 1.5} Q${short ? 32 : 35} ${top + 3.5} ${short ? 33 : 36} ${top + 10}`} color={st} width={0.4} />
          <Stitch d={`M${short ? 74 : 70} ${top + 1.5} Q${short ? 68 : 65} ${top + 3.5} ${short ? 67 : 64} ${top + 10}`} color={st} width={0.4} />
        </>
      )}
      {cut === "straight" && !spec.stripe && (
        <>
          <circle cx={short ? 34 : 37} cy={top + 10} r="0.8" fill="#C8863F" />
          <circle cx={short ? 66 : 63} cy={top + 10} r="0.8" fill="#C8863F" />
          <path d={`M${short ? 62 : 60} ${top + 1} h5 v4 h-5Z`} fill="none" stroke={st} strokeWidth="0.4" strokeDasharray="1 0.8" />
        </>
      )}
      {cut === "cargo" && (
        <>
          {[short ? 15.5 : 22.5, short ? 72 : 65.5].map((x) => (
            <g key={x}>
              <rect x={x} y={short ? 44 : 50} width="12.5" height="14" rx="1.2" fill={darken(fill, 0.04)} stroke={edge} strokeWidth="0.6" />
              <path d={`M${x - 0.4} ${short ? 44 : 50} h13.3 v4 h-13.3Z`} fill={darken(fill, 0.12)} stroke={edge} strokeWidth="0.5" />
              <path d={`M${x + 6.2} ${short ? 46 : 52} v2`} stroke={darken(fill, 0.4)} strokeWidth="1" />
              <Stitch d={`M${x + 1} ${short ? 49 : 55} V${short ? 57 : 63} H${x + 11.5} V${short ? 49 : 55}`} color={st} width={0.4} />
            </g>
          ))}
        </>
      )}
      <Outline d={d} fill={fill} />
    </>
  );
};

// ---------- Shoes ----------

const Shoe = ({ spec, uid }: { spec: ShoeSpec; uid: string }) => {
  const { cut, fill, accent } = spec;
  const edge = darken(fill, 0.38);

  // Top-down sole for one foot, centered on x
  const upper = (x: number) => `M${x - 12} 32 C${x - 13} 14 ${x - 6} 8 ${x} 8 C${x + 6} 8 ${x + 13} 14 ${x + 12} 32 L${x + 11} 76 C${x + 10} 88 ${x - 10} 88 ${x - 11} 76 Z`;
  const soleRim = (x: number) => `M${x - 13.5} 31 C${x - 14.5} 12 ${x - 6} 6 ${x} 6 C${x + 6} 6 ${x + 14.5} 12 ${x + 13.5} 31 L${x + 12.5} 77 C${x + 11.5} 91 ${x - 11.5} 91 ${x - 12.5} 77 Z`;

  const pair = (draw: (x: number, i: number) => ReactNode, tilt = 7) =>
    [30, 69].map((x, i) => (
      <g key={x} transform={`rotate(${i ? tilt : -tilt} ${x} 50)`}>
        {draw(x, i)}
      </g>
    ));

  const sneaker = (x: number, i: number) => {
    const id = `${uid}-${i}`;
    return (
      <>
        <path d={soleRim(x)} fill={cut === "trail" ? darken(fill, 0.45) : "#EFE9DE"} stroke={darken("#EFE9DE", 0.35)} strokeWidth="0.6" />
        <Fabric d={upper(x)} fill={fill} uid={id} texture="knit" textureOpacity={0.12} />
        <Inside uid={id}>
          {/* Toe cap and heel counter */}
          <path d={`M${x - 13} 30 C${x - 12} 12 ${x + 12} 12 ${x + 13} 30 C${x + 6} 24 ${x - 6} 24 ${x - 13} 30Z`} fill={darken(fill, 0.08)} />
          <path d={`M${x - 12} 72 C${x - 6} 80 ${x + 6} 80 ${x + 12} 72 L${x + 12} 90 H${x - 12}Z`} fill={cut === "classic" ? accent : darken(fill, 0.12)} opacity={cut === "classic" ? 0.85 : 1} />
          {cut !== "classic" && <path d={`M${x - 13} 62 C${x - 4} 56 ${x + 4} 66 ${x + 13} 58`} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />}
          <path d={`M${x - 8} 20 C${x - 6} 40 ${x - 7} 60 ${x - 6} 72`} fill="none" stroke={lighten(fill, 0.4)} strokeWidth="2.5" opacity={0.45} filter="url(#g-soft)" />
        </Inside>
        {/* Tongue, eyelets and laces */}
        <path d={`M${x - 5.5} 36 Q${x} 33 ${x + 5.5} 36 L${x + 5} 66 Q${x} 69 ${x - 5} 66Z`} fill={darken(fill, 0.05)} stroke={edge} strokeWidth="0.4" />
        {[39, 45, 51, 57, 63].map((y) => (
          <g key={y}>
            <circle cx={x - 6.6} cy={y} r="0.8" fill={darken(fill, 0.45)} />
            <circle cx={x + 6.6} cy={y} r="0.8" fill={darken(fill, 0.45)} />
            <path d={`M${x - 6.6} ${y} L${x + 6.6} ${y + 3}`} stroke={cut === "classic" ? "#F4EFE6" : accent} strokeWidth="1.2" strokeLinecap="round" />
            <path d={`M${x + 6.6} ${y} L${x - 6.6} ${y + 3}`} stroke={cut === "classic" ? darken("#F4EFE6", 0.08) : darken(accent, 0.1)} strokeWidth="1.2" strokeLinecap="round" />
          </g>
        ))}
        <Outline d={upper(x)} fill={fill} />
      </>
    );
  };

  // Side view: one boot drawn, the second offset behind it
  const sidePair = (draw: (back: boolean) => ReactNode) => (
    <>
      <g transform="translate(9 -12)" opacity={0.92}>
        {draw(true)}
      </g>
      {draw(false)}
    </>
  );

  switch (cut) {
    case "classic":
    case "running":
    case "trail":
      return <>{pair(sneaker)}</>;
    case "loafer":
      return (
        <>
          {pair((x, i) => {
            const id = `${uid}-${i}`;
            return (
              <>
                <path d={soleRim(x)} fill={darken(fill, 0.4)} />
                <Fabric d={upper(x)} fill={fill} uid={id} texture="smooth" />
                <Inside uid={id}>
                  <path d={`M${x - 8} 18 C${x - 7} 40 ${x - 8} 60 ${x - 7} 74`} fill="none" stroke={lighten(fill, 0.45)} strokeWidth="3" opacity={0.5} filter="url(#g-soft)" />
                  <path d={`M${x - 10} 58 C${x - 4} 72 ${x + 4} 72 ${x + 10} 58 L${x + 12} 92 H${x - 12}Z`} fill={darken(fill, 0.55)} />
                </Inside>
                <path d={`M${x - 9.5} 50 C${x - 4} 44 ${x + 4} 44 ${x + 9.5} 50`} fill="none" stroke={darken(fill, 0.35)} strokeWidth="1.6" />
                <rect x={x - 5} y="46" width="10" height="4.5" rx="1.5" fill={darken(fill, 0.2)} stroke={edge} strokeWidth="0.4" />
                <Stitch d={`M${x - 9.5} 26 C${x - 4} 19 ${x + 4} 19 ${x + 9.5} 26`} color={lighten(fill, 0.35)} width={0.5} />
                <Outline d={upper(x)} fill={fill} />
              </>
            );
          })}
        </>
      );
    case "hightop":
      return sidePair((back) => (
        <>
          <path d="M18 80 H86 Q88 80 88 76 V72 H17 V76 Q17 80 18 80Z" fill="#EFE9DE" stroke={darken("#EFE9DE", 0.35)} strokeWidth="0.5" />
          <path d="M20 14 Q20 11 23 11 H44 Q47 11 47 14 V52 Q52 58 61 60 L77 63 Q87 65 87 72 H18 V17Z" fill={back ? darken(fill, 0.12) : fill} stroke={edge} strokeWidth="0.7" />
          <path d="M61 60 L77 63 Q87 65 87 72 H60Z" fill="#EFE9DE" />
          <path d="M18 74 H88" stroke={accent} strokeWidth="1.4" />
          <circle cx="29" cy="38" r="5" fill="#EFE9DE" stroke={darken(fill, 0.3)} strokeWidth="0.5" />
          <circle cx="29" cy="38" r="2.4" fill={accent} />
          {[18, 26, 34, 42, 50].map((y) => (
            <g key={y}>
              <circle cx="44" cy={y} r="0.9" fill="#DCD3C2" />
              <path d={`M40 ${y + 1} L47 ${y + 3}`} stroke="#F4EFE6" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          ))}
        </>
      ));
    case "flip":
    case "slide":
    case "sandal":
      return (
        <>
          {pair(
            (x, i) => {
              const id = `${uid}-${i}`;
              const sole = `M${x - 11} 26 C${x - 12} 9 ${x - 5} 6 ${x} 6 C${x + 5} 6 ${x + 12} 9 ${x + 11} 26 L${x + 10} 78 C${x + 9} 92 ${x - 9} 92 ${x - 10} 78 Z`;
              return (
                <>
                  <path d={sole} fill={darken(fill, 0.25)} transform="translate(0.8 1.6)" />
                  <Fabric d={sole} fill={fill} uid={id} texture="smooth" />
                  <Inside uid={id}>
                    <path d={`M${x - 5} 14 C${x - 6} 40 ${x - 5} 62 ${x - 3} 80`} fill="none" stroke={darken(fill, 0.2)} strokeWidth="6" opacity={0.25} filter="url(#g-soft)" />
                  </Inside>
                  {cut === "flip" && (
                    <>
                      <path d={`M${x} 22 Q${x - 7} 30 ${x - 11} 46`} fill="none" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
                      <path d={`M${x} 22 Q${x + 7} 30 ${x + 11} 46`} fill="none" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
                      <circle cx={x} cy="22" r="1.8" fill={darken(accent, 0.2)} />
                    </>
                  )}
                  {cut === "slide" && (
                    <>
                      <path d={`M${x - 12.5} 22 Q${x} 16 ${x + 12.5} 22 L${x + 12} 44 Q${x} 48 ${x - 12} 44Z`} fill={accent} stroke={darken(accent, 0.3)} strokeWidth="0.5" />
                      <path d={`M${x - 8} 30 H${x + 8} M${x - 8} 36 H${x + 8}`} stroke={darken(accent, 0.25)} strokeWidth="1.2" />
                    </>
                  )}
                  {cut === "sandal" &&
                    [24, 40, 68].map((y) => (
                      <g key={y}>
                        <path d={`M${x - 11.5} ${y} Q${x} ${y - 3} ${x + 11.5} ${y}`} fill="none" stroke={accent} strokeWidth="3.6" strokeLinecap="round" />
                        <Stitch d={`M${x - 10} ${y - 0.6} Q${x} ${y - 3.4} ${x + 10} ${y - 0.6}`} color={lighten(accent, 0.4)} width={0.4} />
                      </g>
                    ))}
                  <Outline d={sole} fill={fill} />
                </>
              );
            },
            6
          )}
        </>
      );
    default: {
      // Boots, side view
      const shaft = cut === "desert" ? 24 : cut === "hiking" ? 14 : 8;
      const body = `M20 ${shaft + 3} Q20 ${shaft} 23 ${shaft} H43 Q46 ${shaft} 46 ${shaft + 3} V52 Q50 58 59 60 L76 63.5 Q87 65.5 87 73 V75 H18 V${shaft + 4}Z`;
      const tread = cut === "hiking" || cut === "rubber";
      return sidePair((back) => (
        <>
          <path d={`M17 75 H87.5 Q88.5 75 88.5 77 V${tread ? 82 : 80} H16.5 V77 Q16.5 75 17 75Z`} fill={darken(accent, 0.15)} />
          {tread && Array.from({ length: 12 }, (_, i) => <rect key={i} x={19 + i * 5.7} y="80" width="3" height="3" fill={darken(accent, 0.4)} />)}
          <path d={body} fill={back ? darken(fill, 0.15) : fill} stroke={darken(fill, 0.4)} strokeWidth="0.7" />
          {!back && (
            <path d={`M24 ${shaft + 4} Q25 40 24 70`} fill="none" stroke={lighten(fill, 0.35)} strokeWidth="3" opacity={0.4} filter="url(#g-soft)" />
          )}
          <path d="M59 60 L76 63.5 Q87 65.5 87 73" fill="none" stroke={darken(fill, 0.3)} strokeWidth="0.6" />
          <Stitch d="M19 71.5 H86" color={thread(fill)} width={0.5} />
          {cut === "chelsea" && <path d={`M30 ${shaft + 2} Q34 ${shaft + 22} 30 52`} fill="none" stroke={darken(fill, 0.5)} strokeWidth="5" opacity={0.8} />}
          {cut === "chelsea" && <path d={`M21 ${shaft} h6 v-4 h-6Z`} fill={darken(fill, 0.3)} />}
          {(cut === "hiking" || cut === "desert") &&
            [shaft + 5, shaft + 13, shaft + 21, shaft + 29].filter((y) => y < 56).map((y) => (
              <g key={y}>
                <circle cx="43" cy={y} r="1" fill="#B8B0A0" />
                <path d={`M39 ${y + 1.5} L46 ${y + 3}`} stroke={cut === "hiking" ? accent : darken(fill, 0.45)} strokeWidth="1.2" strokeLinecap="round" />
              </g>
            ))}
          {cut === "hiking" && <path d={`M20 ${shaft + 1} Q33 ${shaft - 3} 46 ${shaft + 1}`} fill="none" stroke={darken(fill, 0.25)} strokeWidth="3" />}
          {cut === "rubber" && <path d={`M20 ${shaft + 6} H46`} stroke={lighten(fill, 0.25)} strokeWidth="2" opacity={0.6} />}
          {cut === "boot" && (
            <>
              <path d={`M20 ${shaft + 6} H46`} stroke={darken(fill, 0.25)} strokeWidth="3" />
              <path d={`M43 ${shaft} v-4 h3 v4`} fill="none" stroke={darken(fill, 0.4)} strokeWidth="1" />
            </>
          )}
        </>
      ));
    }
  }
};

// ---------- Extras (same for every style) ----------

const Extra = ({ kind, uid }: { kind: string; uid: string }) => {
  switch (kind) {
    case "umbrella": {
      const canopy = "M50 6 C41 26 37 50 36 72 Q43 76 50 72 Q57 76 64 72 C63 50 59 26 50 6Z";
      return (
        <>
          <Fabric d={canopy} fill="#9B3354" uid={uid} texture="smooth" />
          <Inside uid={uid}>
            <path d="M50 6 C46 30 44 52 43 74 M50 6 C54 30 56 52 57 74" fill="none" stroke={darken("#9B3354", 0.35)} strokeWidth="0.8" />
            <path d="M47 14 C44 34 42 52 42 70" fill="none" stroke={lighten("#9B3354", 0.4)} strokeWidth="2.5" opacity={0.5} filter="url(#g-soft)" />
          </Inside>
          <path d="M40 44 Q50 47 60 44 L60.5 49 Q50 52 39.5 49Z" fill={darken("#9B3354", 0.25)} />
          <circle cx="50" cy="47" r="1.3" fill="#E9DFCF" />
          <path d="M50 72 V86 Q50 95 58.5 95 Q66 95 66 87.5" fill="none" stroke="#3B2A1C" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 72 V86" stroke="#6B4E33" strokeWidth="1.4" strokeLinecap="round" opacity={0.6} />
          <Outline d={canopy} fill="#9B3354" />
        </>
      );
    }
    case "sunglasses":
      return (
        <>
          <path d="M10 42 Q30 37 50 40 Q70 37 90 42" fill="none" stroke="#2A1F17" strokeWidth="2.6" strokeLinecap="round" />
          {[30, 70].map((cx) => (
            <g key={cx}>
              <path d={`M${cx - 16} 41 Q${cx - 17} 62 ${cx} 62 Q${cx + 15} 62 ${cx + 15} 41 Q${cx} 38 ${cx - 16} 41Z`} fill="#2A1F17" />
              <path d={`M${cx - 13} 43 Q${cx - 13} 58 ${cx} 59 Q${cx + 12} 58 ${cx + 12} 43 Q${cx} 40.5 ${cx - 13} 43Z`} fill="#4A3A30" />
              <path d={`M${cx - 9} 46 L${cx - 2} 54`} stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
            </g>
          ))}
          <path d="M46 42 Q50 39.5 54 42" fill="none" stroke="#2A1F17" strokeWidth="2.4" />
        </>
      );
    case "cap": {
      const crown = "M50 12 C70 12 82 26 82 46 C82 64 68 76 50 76 C32 76 18 64 18 46 C18 26 30 12 50 12Z";
      return (
        <>
          <path d="M26 66 Q50 58 74 66 Q78 84 50 96 Q22 84 26 66Z" fill={darken("#5E8C3A", 0.12)} stroke={darken("#5E8C3A", 0.4)} strokeWidth="0.7" />
          <Stitch d="M30 70 Q50 63 70 70" color={lighten("#5E8C3A", 0.4)} width={0.5} />
          <Fabric d={crown} fill="#5E8C3A" uid={uid} texture="twill" textureOpacity={0.2} />
          <Inside uid={uid}>
            <path d="M50 12 V76 M22 32 Q50 52 78 32 M20 58 Q50 44 80 58" fill="none" stroke={darken("#5E8C3A", 0.32)} strokeWidth="0.7" />
            <path d="M34 22 Q30 34 30 46" fill="none" stroke={lighten("#5E8C3A", 0.4)} strokeWidth="3" opacity={0.5} filter="url(#g-soft)" />
          </Inside>
          <circle cx="50" cy="44" r="2.6" fill={darken("#5E8C3A", 0.2)} stroke={darken("#5E8C3A", 0.45)} strokeWidth="0.5" />
          <Outline d={crown} fill="#5E8C3A" />
        </>
      );
    }
    case "sunscreen": {
      const tube = "M35 16 Q35 12 39 12 H61 Q65 12 65 16 L62 80 H38 Z";
      return (
        <>
          <Fabric d={tube} fill="#FFFBF4" uid={uid} texture="smooth" />
          <Inside uid={uid}>
            <path d="M58 14 L56 80" stroke={darken("#FFFBF4", 0.15)} strokeWidth="5" opacity={0.6} filter="url(#g-soft)" />
          </Inside>
          <path d="M35 14 H65 V18 H35Z" fill={darken("#FFFBF4", 0.08)} />
          <circle cx="50" cy="38" r="9" fill="#F4CE87" />
          <path d="M50 26 V24 M50 52 V50 M38 38 H36 M64 38 H62 M41.5 29.5 L40 28 M60 48 L58.5 46.5" stroke="#E8833A" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M40 58 H60 M42 64 H58" stroke="#E8833A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 80 H60 L58 92 Q50 95 42 92Z" fill="#E8833A" stroke={darken("#E8833A", 0.35)} strokeWidth="0.6" />
          <Outline d={tube} fill="#D8CBB3" />
        </>
      );
    }
    case "scarf": {
      const band = "M16 28 Q50 16 84 28 L84 42 Q50 30 16 42 Z";
      const tail = "M56 34 L72 34 L68 86 L52 86 Z";
      return (
        <>
          <Fabric d={tail} fill="#8E2F4D" uid={`${uid}-t`} texture="knit" textureOpacity={0.2} />
          <Inside uid={`${uid}-t`}>
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={52 + i * 3.2} y="30" width="1" height="60" fill={darken("#8E2F4D", 0.25)} opacity={0.5} />
            ))}
          </Inside>
          <Outline d={tail} fill="#8E2F4D" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${53.5 + i * 2.8} 86 v7`} stroke="#8E2F4D" strokeWidth="1.3" strokeLinecap="round" />
          ))}
          <Fabric d={band} fill="#9B3354" uid={uid} texture="knit" textureOpacity={0.2} />
          <Inside uid={uid}>
            <path d="M18 34 Q50 22 82 34" fill="none" stroke={lighten("#9B3354", 0.35)} strokeWidth="3" opacity={0.45} filter="url(#g-soft)" />
            {Array.from({ length: 20 }, (_, i) => (
              <rect key={i} x={16 + i * 3.5} y="10" width="0.9" height="40" fill={darken("#9B3354", 0.25)} opacity={0.4} />
            ))}
          </Inside>
          <Outline d={band} fill="#9B3354" />
        </>
      );
    }
    case "beanie": {
      const dome = "M18 64 C18 34 32 22 50 22 C68 22 82 34 82 64 Z";
      const cuff = "M14 62 Q50 58 86 62 L86 82 Q50 86 14 82 Z";
      return (
        <>
          <Fabric d={dome} fill="#9B3354" uid={uid} texture="knit" textureOpacity={0.22} />
          <Inside uid={uid}>
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={`M${20 + i * 4.5} 66 Q${50 + (i - 6.5) * 2} 30 ${50 + (i - 6.5) * 0.6} 20`} fill="none" stroke={darken("#9B3354", 0.25)} strokeWidth="0.8" opacity={0.5} />
            ))}
            <path d="M30 40 Q26 50 26 62" fill="none" stroke={lighten("#9B3354", 0.4)} strokeWidth="3" opacity={0.45} filter="url(#g-soft)" />
          </Inside>
          <Outline d={dome} fill="#9B3354" />
          <Fabric d={cuff} fill={darken("#9B3354", 0.1)} uid={`${uid}-c`} texture="knit" textureOpacity={0.2} />
          <Inside uid={`${uid}-c`}>
            {Array.from({ length: 24 }, (_, i) => (
              <rect key={i} x={15 + i * 3} y="58" width="1" height="30" fill={darken("#9B3354", 0.35)} opacity={0.5} />
            ))}
          </Inside>
          <Outline d={cuff} fill={darken("#9B3354", 0.1)} />
          <circle cx="50" cy="20" r="9" fill="#F4EFE6" filter="url(#g-knit)" opacity={0.4} />
          <circle cx="50" cy="20" r="8.5" fill="#F4EFE6" stroke={darken("#F4EFE6", 0.2)} strokeWidth="0.6" strokeDasharray="1 1.2" />
        </>
      );
    }
    case "socks": {
      // A pair of crew socks, one tucked behind the other
      const d = "M30 6 H54 V56 C54 62 58 65 64 67 L80 71 C91 74 93 90 82 94 L46 94 C33 94 27 84 27 72 V6 Z";
      return (
        <>
          {[1, 0].map((i) => {
            const id = `${uid}-${i}`;
            const color = i ? "#D9CDB8" : "#EFE6D6";
            return (
              <g key={i} transform={i ? "translate(22 6) scale(0.78)" : "translate(4 10) scale(0.82)"}>
                <Fabric d={d} fill={color} uid={id} texture="knit" textureOpacity={0.22} />
                <Inside uid={id}>
                  {/* Ribbed cuff with two stripes */}
                  {Array.from({ length: 9 }, (_, k) => (
                    <rect key={k} x={29 + k * 3} y="6" width="0.9" height="15" fill={darken(color, 0.3)} opacity={0.45} />
                  ))}
                  <path d="M26 24 H56" stroke="#9B3354" strokeWidth="2.6" />
                  <path d="M26 29.5 H56" stroke="#4F86C0" strokeWidth="2" />
                  {/* Darker heel and toe */}
                  <path d="M24 74 C26 88 34 96 48 96 L48 80 C40 80 34 76 32 70 Z" fill={darken(color, 0.14)} />
                  <path d="M78 68 C94 72 96 96 80 96 L74 96 C78 88 78 76 74 68 Z" fill={darken(color, 0.14)} />
                  <path d="M34 12 Q31 40 33 64" fill="none" stroke={lighten(color, 0.5)} strokeWidth="3" opacity={0.5} filter="url(#g-soft)" />
                </Inside>
                <Outline d={d} fill={color} />
              </g>
            );
          })}
        </>
      );
    }
    case "underwear": {
      // Boxer briefs with an elastic waistband
      const d = "M13 24 Q50 20 87 24 L89 74 Q75 78 61 74 L57 57 Q50 53 43 57 L39 74 Q25 78 11 74 Z";
      const color = "#3E6E9E";
      return (
        <>
          <Fabric d={d} fill={color} uid={uid} texture="smooth" />
          <Inside uid={uid}>
            <path d="M10 20 Q50 16 90 20 L90 33 Q50 29 10 33 Z" fill={darken(color, 0.35)} />
            <path d="M12 26.5 Q50 22.5 88 26.5" fill="none" stroke={lighten(color, 0.35)} strokeWidth="1.2" opacity={0.7} />
            <Stitch d="M12 34.5 Q50 30.5 88 34.5" color={lighten(color, 0.45)} width={0.5} />
            {/* Front seam and leg hems */}
            <path d="M50 34 Q47 46 50 55" fill="none" stroke={darken(color, 0.3)} strokeWidth="0.9" />
            <Stitch d="M12 70 Q25 74 39 70" color={lighten(color, 0.4)} width={0.5} />
            <Stitch d="M61 70 Q75 74 88 70" color={lighten(color, 0.4)} width={0.5} />
            <path d="M20 38 Q18 54 20 68" fill="none" stroke={lighten(color, 0.5)} strokeWidth="3" opacity={0.4} filter="url(#g-soft)" />
          </Inside>
          <Outline d={d} fill={color} />
        </>
      );
    }
    case "gloves":
      // A pair of knitted mittens, the second mirrored
      return (
        <>
          {[0, 1].map((i) => {
            const id = `${uid}-${i}`;
            const d = "M20 90 V56 C19 34 28 22 40 22 C52 22 58 34 58 50 L58 54 C62 47 70 47 72 54 C74 60 66 68 58 72 V90 Z";
            return (
              <g key={i} transform={i ? "translate(99 24) scale(-0.66 0.66) rotate(-8 40 56)" : "translate(1 18) scale(0.66) rotate(-8 40 56)"}>
                <Fabric d={d} fill="#5E6B3A" uid={id} texture="knit" textureOpacity={0.2} />
                <Inside uid={id}>
                  <path d="M18 78 H74 V92 H18Z" fill={darken("#5E6B3A", 0.16)} />
                  {Array.from({ length: 14 }, (_, k) => (
                    <rect key={k} x={19 + k * 3} y="78" width="0.9" height="14" fill={darken("#5E6B3A", 0.4)} opacity={0.5} />
                  ))}
                  {/* A simple knitted band across the back of the hand */}
                  <path d="M18 52 H74" stroke="#E9DFCF" strokeWidth="2.2" opacity={0.8} />
                  <path d="M18 57 H74" stroke="#9B3354" strokeWidth="1.6" opacity={0.85} />
                  <path d="M28 30 Q24 44 25 60" fill="none" stroke={lighten("#5E6B3A", 0.4)} strokeWidth="3" opacity={0.45} filter="url(#g-soft)" />
                </Inside>
                <Outline d={d} fill="#5E6B3A" />
              </g>
            );
          })}
        </>
      );
    default:
      return null;
  }
};

const isTop = (spec: Spec): spec is TopSpec => "shape" in spec;
const isBottom = (spec: Spec): spec is BottomSpec => !("shape" in spec) && ["straight", "jogger", "flare", "cargo", "chino"].includes((spec as BottomSpec).cut);

const CLOTHES = new Set<string>(["tank", "tee", "long", "overshirt", "sweater", "windbreaker", "jacket", "raincoat", "coat", "shorts", "pants", "sneakers", "flipflops", "boots", "bootsWet"]);

/** The drawing for one item (clothing in the given style, or an accessory) */
export const itemArt = (kind: string, style: Style, uid: string): ReactNode => {
  if (!CLOTHES.has(kind)) return <Extra kind={kind} uid={uid} />;
  const spec = STYLE_SPECS[style][kind as ItemKind];
  if (isTop(spec)) return <Top spec={spec} uid={uid} />;
  if (isBottom(spec)) return <Pants spec={spec} short={kind === "shorts"} uid={uid} />;
  return <Shoe spec={spec as ShoeSpec} uid={uid} />;
};

/** Back-compat alias used by the style picker */
export const garmentArt = (kind: ItemKind, style: Style, uid: string) => itemArt(kind, style, uid);

import { Outfit } from "../lib/recommend";

// The dressed mascot. Garments are drawn inside-out so each layer sits on top of the last,
// and the open fronts of shirts, jackets and coats show the layers underneath, like rings in a cut onion.

const INK = "#2A1F17";
const SKIN = "#E3A453";
const C = {
  base: "#FFFBF4",
  overshirt: "#B5543A",
  sweater: "#D9A441",
  jacket: "#5E6B3A",
  coat: "#4B403B",
  denim: "#3E5C7A",
  red: "#9B3354",
  green: "#5E8C3A",
  boot: "#6B4A2E",
};

const L_SHOULDER = [91, 136] as const;
const R_SHOULDER = [149, 136] as const;
const L_HAND = [76, 202] as const;
const R_HAND = [164, 202] as const;

/** A limb or sleeve drawn as a thick round line with an ink outline */
const Limb = ({ from, to, width, color, part = 1 }: { from: readonly number[]; to: readonly number[]; width: number; color: string; part?: number }) => {
  const x2 = from[0] + (to[0] - from[0]) * part;
  const y2 = from[1] + (to[1] - from[1]) * part;
  return (
    <g strokeLinecap="round">
      <line x1={from[0]} y1={from[1]} x2={x2} y2={y2} stroke={INK} strokeWidth={width + 5} />
      <line x1={from[0]} y1={from[1]} x2={x2} y2={y2} stroke={color} strokeWidth={width} />
    </g>
  );
};

const Sleeves = ({ width, color, part = 0.9 }: { width: number; color: string; part?: number }) => (
  <>
    <Limb from={L_SHOULDER} to={L_HAND} width={width} color={color} part={part} />
    <Limb from={R_SHOULDER} to={R_HAND} width={width} color={color} part={part} />
  </>
);

/** Torso panel; with a gap it's an open front showing what's underneath */
const Torso = ({ pad, bottom, color, gap = 0, lapels = false }: { pad: number; bottom: number; color: string; gap?: number; lapels?: boolean }) => {
  const l = 88 - pad;
  const r = 152 + pad;
  const top = 125 - pad / 2;
  const s = { fill: color, stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  if (!gap) return <rect x={l} y={top} width={r - l} height={bottom - top} rx={14} {...s} />;
  const half = gap / 2;
  return (
    <g>
      <path d={`M${120 - half} ${top} H${l + 14} Q${l} ${top} ${l} ${top + 14} V${bottom} H${120 - half} Z`} {...s} />
      <path d={`M${120 + half} ${top} H${r - 14} Q${r} ${top} ${r} ${top + 14} V${bottom} H${120 + half} Z`} {...s} />
      {lapels && (
        <>
          <path d={`M${120 - half} ${top} L${120 - half - 12} ${top} L${120 - half} ${top + 30} Z`} fill="rgba(0,0,0,0.18)" />
          <path d={`M${120 + half} ${top} L${120 + half + 12} ${top} L${120 + half} ${top + 30} Z`} fill="rgba(0,0,0,0.18)" />
        </>
      )}
    </g>
  );
};

export const OnionFigure = ({ outfit, className = "" }: { outfit: Outfit; className?: string }) => {
  const { top, layers, bottom, shoes, extras } = outfit;
  const has = (e: string) => extras.includes(e as never);
  const hat = has("beanie") ? "beanie" : has("cap") ? "cap" : null;

  return (
    <svg viewBox="24 -66 196 388" className={className} role="img" aria-hidden="true">
      {/* Umbrella sits behind the figure, held in the right hand */}
      {has("umbrella") && (
        <g className="garment">
          <path d="M164 206 L150 -8" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M164 206 q2 10 -6 10" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path
            d="M88 -6 Q150 -76 212 -6 Q201 -14 191 -6 Q181 -14 171 -6 Q160 -14 150 -6 Q140 -14 129 -6 Q119 -14 109 -6 Q99 -14 88 -6 Z"
            fill={C.red}
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path d="M150 -44 L150 -6 M150 -44 Q128 -30 129 -6 M150 -44 Q172 -30 171 -6" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
        </g>
      )}

      {/* Legs */}
      <Limb from={[109, 204]} to={[107, 300]} width={15} color={SKIN} />
      <Limb from={[131, 204]} to={[133, 300]} width={15} color={SKIN} />

      {/* Bottoms */}
      <g className="garment" key={bottom}>
        {bottom === "shorts" ? (
          <path d="M95 198 H145 L147 242 H122 L120 224 L118 242 H93 Z" fill={C.denim} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        ) : (
          <path d="M95 198 H145 L146 298 H123 L120 226 L117 298 H94 Z" fill={C.denim} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        )}
      </g>

      {/* Shoes */}
      <g className="garment" key={shoes}>
        {shoes === "flipflops" && (
          <>
            <rect x={92} y={305} width={26} height={6} rx={3} fill={C.red} stroke={INK} strokeWidth={2} />
            <rect x={122} y={305} width={26} height={6} rx={3} fill={C.red} stroke={INK} strokeWidth={2} />
            <ellipse cx={106} cy={302} rx={11} ry={5} fill={SKIN} stroke={INK} strokeWidth={2} />
            <ellipse cx={134} cy={302} rx={11} ry={5} fill={SKIN} stroke={INK} strokeWidth={2} />
            <path d="M101 304 L107 297 L112 304 M129 304 L135 297 L140 304" fill="none" stroke={C.red} strokeWidth={2.5} strokeLinecap="round" />
          </>
        )}
        {shoes === "sneakers" && (
          <>
            <path d="M90 311 Q90 298 102 296 H114 V311 Z" fill={C.base} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M150 311 Q150 298 138 296 H126 V311 Z" fill={C.base} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M90 307 H114 M126 307 H150" stroke={INK} strokeWidth={2} />
          </>
        )}
        {shoes === "boots" && (
          <>
            <path d="M99 272 H116 V311 H88 Q88 300 99 298 Z" fill={C.boot} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M141 272 H124 V311 H152 Q152 300 141 298 Z" fill={C.boot} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M88 306 H116 M124 306 H152" stroke={INK} strokeWidth={2} />
          </>
        )}
      </g>

      {/* Arms, then the base top */}
      <Sleeves width={13} color={SKIN} part={1} />
      <g className="garment" key={top}>
        {top === "tee" && <Sleeves width={19} color={C.base} part={0.38} />}
        {top === "long" && <Sleeves width={18} color={C.base} part={0.92} />}
        <Torso pad={0} bottom={206} color={C.base} />
        {top === "tank" && <path d="M98 125 Q120 146 142 125" fill="none" stroke={INK} strokeWidth={2.5} />}
      </g>

      {/* Layers, inside to outside */}
      {layers.map((layer, i) => {
        const pad = 3 + i * 3;
        return (
          <g className="garment" key={layer} style={{ animationDelay: `${80 * (i + 1)}ms` }}>
            {layer === "overshirt" && (
              <>
                <Sleeves width={19 + i * 2} color={C.overshirt} part={0.88} />
                <Torso pad={pad} bottom={210} color={C.overshirt} gap={18} />
              </>
            )}
            {layer === "sweater" && (
              <>
                <Sleeves width={20 + i * 2} color={C.sweater} part={0.88} />
                <Torso pad={pad} bottom={208} color={C.sweater} />
                <path d={`M${88 - pad + 4} 200 H${152 + pad - 4}`} stroke="rgba(0,0,0,0.2)" strokeWidth={3} />
                <path d="M106 124 Q120 136 134 124" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
              </>
            )}
            {layer === "jacket" && (
              <>
                <Sleeves width={22 + i * 2} color={C.jacket} part={0.86} />
                <Torso pad={pad} bottom={214} color={C.jacket} gap={22} lapels />
              </>
            )}
            {layer === "coat" && (
              <>
                <Sleeves width={23 + i * 2} color={C.coat} part={0.86} />
                <Torso pad={pad} bottom={252} color={C.coat} gap={26} lapels />
                <circle cx={104} cy={170} r={2.5} fill="rgba(255,255,255,0.5)" />
                <circle cx={104} cy={196} r={2.5} fill="rgba(255,255,255,0.5)" />
                <circle cx={104} cy={222} r={2.5} fill="rgba(255,255,255,0.5)" />
              </>
            )}
          </g>
        );
      })}

      {/* Hands on top of the sleeves */}
      <circle cx={L_HAND[0]} cy={L_HAND[1]} r={8} fill={SKIN} stroke={INK} strokeWidth={2.5} />
      <circle cx={R_HAND[0]} cy={R_HAND[1]} r={8} fill={SKIN} stroke={INK} strokeWidth={2.5} />

      {/* Scarf */}
      {has("scarf") && (
        <g className="garment">
          <rect x={95} y={112} width={50} height={15} rx={7} fill={C.red} stroke={INK} strokeWidth={2.5} />
          <path d="M126 122 L140 122 L137 162 L124 160 Z" fill={C.red} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      )}

      {/* Head: the onion */}
      {!hat && (
        <g>
          <path d="M120 20C117 12 111 9 105 10 109 13 114 16 120 20Z" fill={C.green} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M120 20C123 10 130 7 136 8 131 12 126 16 120 20Z" fill={C.green} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </g>
      )}
      <path d="M120 18C126 34 160 44 160 80 160 106 142 120 120 120 98 120 80 106 80 80 80 44 114 34 120 18Z" fill={SKIN} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M120 28C124 42 145 52 148 80M120 28C116 42 95 52 92 80" fill="none" stroke="#C8782F" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M100 118 L99 124 M120 120 V126 M140 118 L141 124" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <circle cx={98} cy={95} r={6} fill="#E8836B" opacity={0.45} />
      <circle cx={142} cy={95} r={6} fill="#E8836B" opacity={0.45} />
      {has("sunglasses") ? (
        <g className="garment">
          <rect x={95} y={76} width={21} height={13} rx={6} fill={INK} />
          <rect x={124} y={76} width={21} height={13} rx={6} fill={INK} />
          <path d="M116 81 H124" stroke={INK} strokeWidth={2.5} />
        </g>
      ) : (
        <>
          <circle cx={106} cy={83} r={4.5} fill={INK} />
          <circle cx={134} cy={83} r={4.5} fill={INK} />
          <circle cx={107.5} cy={81.5} r={1.4} fill="#fff" />
          <circle cx={135.5} cy={81.5} r={1.4} fill="#fff" />
        </>
      )}
      <path d="M112 98 Q120 105 128 98" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />

      {hat === "cap" && (
        <g className="garment">
          <path d="M90 56 Q120 14 150 56 Z" fill={C.green} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M146 54 Q164 52 172 58 Q160 62 146 59 Z" fill={C.green} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      )}
      {hat === "beanie" && (
        <g className="garment">
          <path d="M88 58 Q120 6 152 58 Z" fill={C.red} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={85} y={52} width={70} height={13} rx={6} fill={C.red} stroke={INK} strokeWidth={2.5} />
          <circle cx={120} cy={20} r={7} fill={C.base} stroke={INK} strokeWidth={2.5} />
        </g>
      )}
    </svg>
  );
};

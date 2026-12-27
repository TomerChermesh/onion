import { MergedHour } from "./aggregate";
import { Feel } from "./plan";

export type Top = "tank" | "tee" | "long";
export type Layer = "overshirt" | "sweater" | "jacket" | "coat";
export type Bottom = "shorts" | "pants";
export type Shoes = "flipflops" | "sneakers" | "boots";
export type Extra = "umbrella" | "sunglasses" | "cap" | "sunscreen" | "scarf" | "beanie";

export interface Moment {
  value: number;
  t: number;
  stop: string;
}

export interface Outfit {
  top: Top;
  /** Inside to outside */
  layers: Layer[];
  /** The day swings enough that the outer layers will come off and on */
  carry: boolean;
  bottom: Bottom;
  shoes: Shoes;
  wetShoes: boolean;
  extras: Extra[];
  /** Base top plus layers: the number in "a 3-layer day" */
  count: number;
  coldest: Moment;
  warmest: Moment;
  wettest: Moment;
  windiest: Moment;
  uvMax: number;
  /** Largest disagreement between sources in any hour of the plan, °C */
  spread: number;
}

export interface StopHours {
  name: string;
  hours: MergedHour[];
}

// Thresholds are in feels-like °C and tuned for a Mediterranean climate,
// where 15° already counts as a proper sweater day.
const OFFSET: Record<Feel, number> = { cold: -3, normal: 0, warm: 3 };

const layersFor = (cold: number): Layer[] => {
  if (cold >= 21) return [];
  if (cold >= 17) return ["overshirt"];
  if (cold >= 12) return ["sweater"];
  if (cold >= 7) return ["sweater", "jacket"];
  return ["sweater", "coat"];
};

export const recommend = (stops: StopHours[], feel: Feel): Outfit | null => {
  const all = stops.flatMap((s) => s.hours.map((h) => ({ h, stop: s.name })));
  if (!all.length) return null;

  const pick = (score: (h: MergedHour) => number, max: boolean): Moment => {
    let best = all[0];
    for (const x of all) if (max ? score(x.h) > score(best.h) : score(x.h) < score(best.h)) best = x;
    return { value: score(best.h), t: best.h.t, stop: best.stop };
  };

  const coldest = pick((h) => h.feels, false);
  const warmest = pick((h) => h.feels, true);
  const wettest = pick((h) => h.pop, true);
  const windiest = pick((h) => h.wind, true);
  const uvMax = Math.max(...all.map((x) => x.h.uv));
  const rainTotal = all.reduce((sum, x) => sum + x.h.precip, 0);
  const spread = Math.max(...all.map((x) => x.h.spread));
  const sunny = all.some((x) => (x.h.sky === "clear" || x.h.sky === "partly") && x.h.uv >= 3);

  const cold = coldest.value + OFFSET[feel];
  const warm = warmest.value + OFFSET[feel];

  const top: Top = warm >= 31 ? "tank" : warm >= 20 ? "tee" : "long";
  const layers = layersFor(cold);
  const bottom: Bottom = (warm >= 25 && cold >= 18) || (warm >= 29 && cold >= 16) ? "shorts" : "pants";

  const wet = wettest.value >= 50 || rainTotal >= 1;
  const shoes: Shoes = wet || cold < 5 ? "boots" : cold >= 22 && warm >= 26 ? "flipflops" : "sneakers";

  const extras: Extra[] = [];
  if (wettest.value >= 40 || rainTotal >= 1) extras.push("umbrella");
  if (sunny) extras.push("sunglasses");
  if (uvMax >= 6) extras.push(...(cold >= 4 ? (["cap", "sunscreen"] as Extra[]) : (["sunscreen"] as Extra[])));
  if (cold < 8) extras.push("scarf");
  if (cold < 4) extras.push("beanie");

  return {
    top,
    layers,
    carry: layers.length > 0 && warm - cold >= 6,
    bottom,
    shoes,
    wetShoes: wet,
    extras,
    count: 1 + layers.length,
    coldest,
    warmest,
    wettest,
    windiest,
    uvMax,
    spread,
  };
};

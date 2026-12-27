import { MergedHour } from "./aggregate";
import { Feel } from "./plan";

export type Top = "tank" | "tee" | "long";
export type Layer = "overshirt" | "sweater" | "windbreaker" | "jacket" | "raincoat" | "coat";
export type Bottom = "shorts" | "pants";
export type Shoes = "flipflops" | "sneakers" | "boots";
export type Extra = "umbrella" | "sunglasses" | "cap" | "sunscreen" | "scarf" | "beanie" | "gloves";

export interface Moment {
  value: number;
  /** Air temperature at that hour, °C */
  air: number;
  t: number;
  stop: string;
}

export interface RainInfo {
  /** Highest chance in any hour, % */
  chance: number;
  /** Expected total over the plan, mm */
  total: number;
  /** First and last hour with a real chance of rain */
  from: number;
  to: number;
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
  /** Strongest gust, km/h */
  windiest: Moment;
  rain: RainInfo | null;
  windy: boolean;
  snow: boolean;
  uvMax: number;
  /** Largest disagreement between sources in any hour of the plan, °C */
  spread: number;
  /** Degrees added to every feels-like value for the user and the place (dial + local climate) */
  offset: number;
}

export interface StopHours {
  name: string;
  hours: MergedHour[];
}

// Thresholds are in feels-like °C (air temperature with wind and humidity folded in) for someone used
// to mild weather. The user's dial and the place's recent weather shift them; see localAdjust.
const DIAL: Record<Feel, number> = { cold: -3, normal: 0, warm: 3 };

/**
 * People get used to their weather: after a cold week 12° feels mild, after a hot one it feels cold.
 * Compare the past week here with a mild 18° and move the thresholds by a quarter of the gap, up to 3°.
 */
export const localAdjust = (baseline: number | null): number =>
  baseline == null ? 0 : Math.max(-3, Math.min(3, (18 - baseline) * 0.25));

// Wind and rain limits
const WINDY_GUST = 40; // km/h: umbrellas turn inside out, a light top stops being enough
const WINDY_MEAN = 28;
const RAIN_CHANCE = 40; // % chance worth carrying something for
const WET_CHANCE = 50; // % where shoes and outer layers should handle it
const HEAVY_TOTAL = 5; // mm over the plan
const HEAVY_HOUR = 2.5; // mm in one hour

const layersFor = (cold: number): Layer[] => {
  if (cold >= 21) return [];
  if (cold >= 17) return ["overshirt"];
  if (cold >= 12) return ["sweater"];
  if (cold >= 7) return ["sweater", "jacket"];
  return ["sweater", "coat"];
};

export const recommend = (stops: StopHours[], feel: Feel, climate = 0): Outfit | null => {
  const all = stops.flatMap((s) => s.hours.map((h) => ({ h, stop: s.name })));
  if (!all.length) return null;

  const pick = (score: (h: MergedHour) => number, max: boolean): Moment => {
    let best = all[0];
    for (const x of all) if (max ? score(x.h) > score(best.h) : score(x.h) < score(best.h)) best = x;
    return { value: score(best.h), air: best.h.temp, t: best.h.t, stop: best.stop };
  };

  const coldest = pick((h) => h.feels, false);
  const warmest = pick((h) => h.feels, true);
  const windiest = pick((h) => Math.max(h.gust, h.wind), true);
  const uvMax = Math.max(...all.map((x) => x.h.uv));
  const spread = Math.max(...all.map((x) => x.h.spread));
  const sunny = all.some((x) => (x.h.sky === "clear" || x.h.sky === "partly") && x.h.uv >= 3);
  const snow = all.some((x) => x.h.sky === "snow");

  // Rain: chance, amount and when
  const rainy = all.filter((x) => x.h.pop >= 30 || x.h.precip >= 0.3);
  const total = all.reduce((sum, x) => sum + x.h.precip, 0);
  const maxHour = Math.max(...all.map((x) => x.h.precip));
  const chance = Math.max(...all.map((x) => x.h.pop));
  const rain: RainInfo | null = rainy.length
    ? { chance, total, from: rainy[0].h.t, to: rainy[rainy.length - 1].h.t, stop: rainy[0].stop }
    : null;
  const carryRain = chance >= RAIN_CHANCE || total >= 1;
  const wet = chance >= WET_CHANCE || total >= 1;
  const heavy = total >= HEAVY_TOTAL || maxHour >= HEAVY_HOUR;
  const windy = windiest.value >= WINDY_GUST || all.some((x) => x.h.wind >= WINDY_MEAN);

  const offset = DIAL[feel] + climate;
  const cold = coldest.value + offset;
  const warm = warmest.value + offset;

  const top: Top = warm >= 31 ? "tank" : warm >= 20 ? "tee" : "long";
  let layers = layersFor(cold);

  // Rain with wind, or heavy rain: a hooded raincoat replaces the light outer layer
  if (wet && (windy || heavy) && cold >= 7) {
    const last = layers.at(-1);
    if (!last) layers = ["raincoat"];
    else if (last === "overshirt" || last === "jacket") layers = [...layers.slice(0, -1), "raincoat"];
    else if (last === "sweater") layers = [...layers, "raincoat"];
  } else if (windy && cold < 24) {
    // Wind cuts through knits: put something windproof on the outside
    const last = layers.at(-1);
    if (!last) layers = ["windbreaker"];
    else if (last === "overshirt") layers = [...layers.slice(0, -1), "windbreaker"];
    else if (last === "sweater") layers = [...layers, "windbreaker"];
  }

  const bottom: Bottom = !heavy && ((warm >= 25 && cold >= 18) || (warm >= 29 && cold >= 16)) ? "shorts" : "pants";
  const shoes: Shoes = wet || snow || cold < 5 ? "boots" : cold >= 22 && warm >= 26 ? "flipflops" : "sneakers";

  const extras: Extra[] = [];
  // In strong wind an umbrella is useless; the raincoat's hood does the job
  if (carryRain && !(windy && layers.includes("raincoat"))) extras.push("umbrella");
  if (sunny) extras.push("sunglasses");
  if (uvMax >= 6) extras.push(...(cold >= 4 ? (["cap", "sunscreen"] as Extra[]) : (["sunscreen"] as Extra[])));
  if (cold < 8 || (windy && cold < 12)) extras.push("scarf");
  if (cold < 4 || snow) extras.push("beanie");
  if (cold < 3 || snow) extras.push("gloves");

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
    windiest,
    rain,
    windy,
    snow,
    uvMax,
    spread,
    offset,
  };
};

import { MergedHour } from "./aggregate";
import { Feel, Mode } from "./plan";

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

// Getting around only by car: you're out just between car and door, so only real cold calls for a
// coat and rain only for an umbrella
const CAR_SHIELD = 8;
// Riding adds its own wind, which bites more when it's cool: ~15 km/h on a bike, far more on a motorbike
const rideChill = (h: MergedHour, moto: boolean) => (moto ? (h.temp <= 20 ? -6 : -3) : h.temp <= 20 ? -3 : -1);
const isWet = (h: MergedHour) => h.pop >= RAIN_CHANCE || h.precip >= 0.3;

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

/**
 * How you get around shapes the whole outfit, not one stop: any riding (bike or motorbike) brings
 * its wind chill and a raincoat instead of an umbrella, a motorbike also a windproof outer layer and
 * gloves sooner, and getting around only by car shelters you from most of the day's weather.
 */
export const recommend = (stops: StopHours[], feel: Feel, climate = 0, modes: Mode[] = ["walk"]): Outfit | null => {
  type X = { h: MergedHour; stop: string };
  const all: X[] = stops.flatMap((s) => s.hours.map((h) => ({ h, stop: s.name })));
  if (!all.length) return null;
  const moto = modes.includes("motorbike");
  const rides = moto || modes.includes("bike");
  const carOnly = modes.length > 0 && modes.every((m) => m === "car");
  // Only on foot, by bus or by car can you hold an umbrella
  const handsFree = modes.some((m) => m === "walk" || m === "transit" || m === "car");
  // Hours spent properly outside; by car alone they only count for cold and an umbrella
  const out = carOnly ? [] : all;
  const open = out.length ? out : all;
  const sheltered = (x: X) => x.h.feels + (carOnly ? CAR_SHIELD : rides ? rideChill(x.h, moto) : 0);

  const pick = (list: X[], score: (x: X) => number, max: boolean) => {
    let best = list[0];
    for (const x of list) if (max ? score(x) > score(best) : score(x) < score(best)) best = x;
    return best;
  };
  const moment = (x: X, value: number): Moment => ({ value, air: x.h.temp, t: x.h.t, stop: x.stop });

  const coldX = pick(all, sheltered, false);
  const coldest = moment(coldX, coldX.h.feels);
  const warmX = pick(open, (x) => x.h.feels, true);
  const warmest = moment(warmX, warmX.h.feels);
  const windX = pick(open, (x) => Math.max(x.h.gust, x.h.wind), true);
  const windiest = moment(windX, Math.max(windX.h.gust, windX.h.wind));
  const uvMax = out.length ? Math.max(...out.map((x) => x.h.uv)) : 0;
  const spread = Math.max(...all.map((x) => x.h.spread));
  const sunny = out.some((x) => (x.h.sky === "clear" || x.h.sky === "partly") && x.h.uv >= 3);
  const snow = out.some((x) => x.h.sky === "snow");

  // Rain: chance, amount and when, from the hours really spent outside
  const rainy = out.filter((x) => x.h.pop >= 30 || x.h.precip >= 0.3);
  const carRain = carOnly ? all.filter((x) => isWet(x.h)) : [];
  const total = out.reduce((sum, x) => sum + x.h.precip, 0);
  const maxHour = out.length ? Math.max(...out.map((x) => x.h.precip)) : 0;
  const chance = Math.max(0, ...out.map((x) => x.h.pop));
  const rainFrom = rainy.length ? rainy : carRain;
  const rain: RainInfo | null = rainFrom.length
    ? {
        chance: Math.max(...rainFrom.map((x) => x.h.pop)),
        total: rainFrom.reduce((sum, x) => sum + x.h.precip, 0),
        from: rainFrom[0].h.t,
        to: rainFrom[rainFrom.length - 1].h.t,
        stop: rainFrom[0].stop,
      }
    : null;
  const wet = chance >= WET_CHANCE || total >= 1;
  const heavy = total >= HEAVY_TOTAL || maxHour >= HEAVY_HOUR;
  const windy = out.length > 0 && (windiest.value >= WINDY_GUST || out.some((x) => x.h.wind >= WINDY_MEAN));
  // An umbrella is for walking and waiting; riding needs both hands, so it's a raincoat
  const rideWet = rides && all.some((x) => isWet(x.h));
  const carryRain = handsFree && (all.some((x) => isWet(x.h)) || all.reduce((sum, x) => sum + x.h.precip, 0) >= 1);
  const rideCold = rides && all.some((x) => sheltered(x) + DIAL[feel] + climate < (moto ? 14 : 8));

  const offset = DIAL[feel] + climate;
  const cold = sheltered(coldX) + offset;
  const warm = warmest.value + offset;

  const top: Top = warm >= 31 ? "tank" : warm >= 20 ? "tee" : "long";
  let layers = layersFor(cold);

  // Rain with wind, or heavy rain: a hooded raincoat replaces the light outer layer
  if ((rideWet || (wet && (windy || heavy))) && cold >= 7) {
    const last = layers.at(-1);
    if (!last) layers = ["raincoat"];
    else if (last === "overshirt" || last === "jacket") layers = [...layers.slice(0, -1), "raincoat"];
    else if (last === "sweater") layers = [...layers, "raincoat"];
  } else if (rideWet) {
    // Riding in the rain when it's cold: a rain shell goes over the coat, since an umbrella is out
    layers = [...layers, "raincoat"];
  } else if ((windy || moto) && cold < 24) {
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
  if (cold < 3 || snow || rideCold) extras.push("gloves");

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

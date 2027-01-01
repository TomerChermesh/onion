/** Shared between the API (server/) and the app (src/). */

export type SourceId = "open-meteo" | "met-norway" | "weatherapi" | "pirate" | "nws";

/** Every source Onion knows, in the order it lists them */
export const ALL_SOURCES: SourceId[] = ["open-meteo", "met-norway", "weatherapi", "pirate", "nws"];

/** Sources that only cover some places and switch on by themselves there */
export const REGIONAL_SOURCES: SourceId[] = ["nws"];

export type Sky = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "storm" | "snow";

/** One forecast hour from one source, in metric units. Missing values are null. */
export interface HourPoint {
  /** Unix time in seconds, start of the hour */
  t: number;
  /** Air temperature, °C */
  temp: number;
  /** Feels-like temperature, °C */
  feels: number | null;
  /** Chance of precipitation, 0–100 */
  pop: number | null;
  /** Precipitation amount for the hour, mm */
  precip: number | null;
  /** Wind speed, km/h */
  wind: number | null;
  /** Wind gusts, km/h */
  gust: number | null;
  uv: number | null;
  sky: Sky;
}

export interface SourceResult {
  id: SourceId;
  ok: boolean;
  hours: HourPoint[];
  error?: string;
}

export interface PointForecast {
  lat: number;
  lon: number;
  sources: SourceResult[];
  /** Mean temperature over the past 7 days here, °C, from Open-Meteo. Null when unavailable. */
  baseline: number | null;
}

export interface ForecastResponse {
  points: PointForecast[];
}

export interface GeoPlace {
  name: string;
  detail: string;
  lat: number;
  lon: number;
  /** What sort of place it is, for the icon in search results */
  kind?: "city" | "area" | "street" | "address" | "poi";
}

export interface AppConfig {
  googleClientId: string | null;
  sources: SourceId[];
  /** The feedback form can be sent on this deployment */
  feedback: boolean;
  /** VAPID public key when morning reminders work on this deployment */
  push: string | null;
}

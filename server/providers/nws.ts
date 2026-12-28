import { HourPoint, Sky } from "../../shared/types";
import { cached } from "../cache";
import { apparentTemp, getJson } from "../http";

/** Rough boxes around the areas the US National Weather Service forecasts. A point outside them is skipped. */
const BOXES: [number, number, number, number][] = [
  [24, 49.5, -125, -66.5], // lower 48
  [51, 71.5, -180, -129.5], // Alaska
  [18.5, 22.5, -161, -154.5], // Hawaii
  [17.8, 18.6, -67.4, -65.2], // Puerto Rico
  [13.2, 13.7, 144.6, 145], // Guam
];
export const inNwsArea = (lat: number, lon: number) =>
  BOXES.some(([s, n, w, e]) => lat >= s && lat <= n && lon >= w && lon <= e);

/** NWS doesn't serve this point (outside the US, or inside a box but across the border) */
export class NotHere extends Error {}

const skyFromText = (text: string): Sky => {
  const t = text.toLowerCase();
  if (t.includes("thunder")) return "storm";
  if (t.includes("snow") || t.includes("sleet") || t.includes("flurr") || t.includes("ice")) return "snow";
  if (t.includes("drizzle") || (t.includes("chance") && (t.includes("rain") || t.includes("shower")))) return "drizzle";
  if (t.includes("rain") || t.includes("shower")) return "rain";
  if (t.includes("fog") || t.includes("haze")) return "fog";
  if (t.includes("partly") || t.includes("mostly sunny") || t.includes("mostly clear")) return "partly";
  if (t.includes("sunny") || t.includes("clear")) return "clear";
  return "cloudy";
};

interface NwsPeriod {
  startTime: string;
  isDaytime: boolean;
  temperature: number;
  temperatureUnit: "F" | "C";
  probabilityOfPrecipitation?: { value: number | null };
  relativeHumidity?: { value: number | null };
  windSpeed?: string;
  shortForecast: string;
}

/** "10 mph", "5 to 15 mph" or "20 km/h" → km/h, taking the top of a range */
const windKmh = (text: string | undefined): number | null => {
  if (!text) return null;
  const nums = text.match(/\d+(\.\d+)?/g)?.map(Number);
  if (!nums?.length) return null;
  const top = Math.max(...nums);
  return text.includes("mph") ? top * 1.609 : top;
};

const HEADERS = { headers: { Accept: "application/geo+json" } };

export const fetchNws = async (lat: number, lon: number): Promise<HourPoint[]> => {
  if (!inNwsArea(lat, lon)) throw new NotHere();
  // The grid for a point never changes, so it is kept for a month
  const hourlyUrl = await cached(`nws-grid:${lat},${lon}`, 60 * 60 * 24 * 30, async () => {
    try {
      const point = await getJson<{ properties: { forecastHourly: string } }>(`https://api.weather.gov/points/${lat},${lon}`, HEADERS);
      return point.properties.forecastHourly;
    } catch (error) {
      if (String(error).includes("404")) return "";
      throw error;
    }
  });
  if (!hourlyUrl) throw new NotHere();

  const data = await getJson<{ properties: { periods: NwsPeriod[] } }>(hourlyUrl, HEADERS);
  return data.properties.periods.map((p) => {
    const temp = p.temperatureUnit === "F" ? ((p.temperature - 32) * 5) / 9 : p.temperature;
    const wind = windKmh(p.windSpeed);
    return {
      t: Math.floor(Date.parse(p.startTime) / 1000),
      temp,
      feels: apparentTemp(temp, p.relativeHumidity?.value ?? null, wind == null ? null : wind / 3.6),
      pop: p.probabilityOfPrecipitation?.value ?? null,
      precip: null,
      wind,
      gust: null,
      uv: null,
      sky: skyFromText(p.shortForecast),
    };
  });
};

import { HourPoint, Sky } from "../../shared/types";
import { apparentTemp, getJson, round } from "../http";

// Symbol codes: https://api.met.no/weatherapi/weathericon/2.0/documentation
const skyFromSymbol = (symbol: string): Sky => {
  if (symbol.includes("thunder")) return "storm";
  if (symbol.includes("snow") || symbol.includes("sleet")) return "snow";
  if (symbol.startsWith("light") && (symbol.includes("rain") || symbol.includes("showers"))) return "drizzle";
  if (symbol.includes("rain") || symbol.includes("showers")) return "rain";
  if (symbol.startsWith("fog")) return "fog";
  if (symbol.startsWith("clearsky")) return "clear";
  if (symbol.startsWith("fair") || symbol.startsWith("partlycloudy")) return "partly";
  return "cloudy";
};

interface MetResponse {
  properties: {
    timeseries: {
      time: string;
      data: {
        instant: {
          details: {
            air_temperature?: number;
            relative_humidity?: number;
            wind_speed?: number;
            wind_speed_of_gust?: number;
            ultraviolet_index_clear_sky?: number;
          };
        };
        next_1_hours?: {
          summary: { symbol_code: string };
          details: { precipitation_amount?: number; probability_of_precipitation?: number };
        };
      };
    }[];
  };
}

export const fetchMetNorway = async (lat: number, lon: number): Promise<HourPoint[]> => {
  // MET asks for at most 4 decimals and an identifying User-Agent (set in getJson)
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${round(lat, 4)}&lon=${round(lon, 4)}`;
  const data = await getJson<MetResponse>(url);
  const hours: HourPoint[] = [];
  for (const entry of data.properties.timeseries) {
    const d = entry.data.instant.details;
    const next = entry.data.next_1_hours;
    // Hourly steps only exist for the short range; after that MET switches to 6-hour steps
    if (d.air_temperature == null || !next) continue;
    const windMs = d.wind_speed ?? null;
    hours.push({
      t: Math.floor(Date.parse(entry.time) / 1000),
      temp: d.air_temperature,
      feels: apparentTemp(d.air_temperature, d.relative_humidity ?? null, windMs),
      pop: next.details.probability_of_precipitation ?? null,
      precip: next.details.precipitation_amount ?? null,
      wind: windMs == null ? null : windMs * 3.6,
      gust: d.wind_speed_of_gust == null ? null : d.wind_speed_of_gust * 3.6,
      uv: d.ultraviolet_index_clear_sky ?? null,
      sky: skyFromSymbol(next.summary.symbol_code),
    });
  }
  return hours;
};

import { HourPoint, Sky } from "../../shared/types";
import { getJson } from "../http";

// Condition codes: https://www.weatherapi.com/docs/weather_conditions.json
const skyFromCode = (code: number, chanceOfRain: number): Sky => {
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return "storm";
  if ([1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264].includes(code))
    return "snow";
  if ([1150, 1153, 1168, 1171, 1180, 1183, 1063, 1240].includes(code)) return chanceOfRain >= 50 ? "drizzle" : "partly";
  if ([1186, 1189, 1192, 1195, 1198, 1201, 1243, 1246].includes(code)) return "rain";
  if ([1030, 1135, 1147].includes(code)) return "fog";
  if (code === 1000) return "clear";
  if (code === 1003) return "partly";
  return "cloudy";
};

interface WaHour {
  time_epoch: number;
  temp_c: number;
  feelslike_c?: number;
  chance_of_rain?: number;
  chance_of_snow?: number;
  precip_mm?: number;
  wind_kph?: number;
  gust_kph?: number;
  uv?: number;
  condition: { code: number };
}

export const fetchWeatherApi = async (lat: number, lon: number, apiKey: string): Promise<HourPoint[]> => {
  // The free plan covers three days, hour by hour
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(apiKey)}&q=${lat},${lon}&days=3&aqi=no&alerts=no`;
  const data = await getJson<{ forecast: { forecastday: { hour: WaHour[] }[] } }>(url);
  return data.forecast.forecastday.flatMap((d) =>
    d.hour.map((h) => {
      const pop = Math.max(h.chance_of_rain ?? 0, h.chance_of_snow ?? 0);
      return {
        t: h.time_epoch,
        temp: h.temp_c,
        feels: h.feelslike_c ?? null,
        pop: h.chance_of_rain == null && h.chance_of_snow == null ? null : pop,
        precip: h.precip_mm ?? null,
        wind: h.wind_kph ?? null,
        gust: h.gust_kph ?? null,
        uv: h.uv ?? null,
        sky: skyFromCode(h.condition.code, pop),
      };
    })
  );
};

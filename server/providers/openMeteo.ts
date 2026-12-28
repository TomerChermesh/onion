import { HourPoint, Sky } from "../../shared/types";
import { getJson } from "../http";

// WMO weather interpretation codes: https://open-meteo.com/en/docs
const skyFromWmo = (code: number): Sky => {
  if (code <= 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
};

interface OpenMeteoResponse {
  hourly: {
    time: number[];
    temperature_2m: (number | null)[];
    apparent_temperature: (number | null)[];
    precipitation_probability: (number | null)[];
    precipitation: (number | null)[];
    wind_speed_10m: (number | null)[];
    wind_gusts_10m: (number | null)[];
    uv_index: (number | null)[];
    weather_code: (number | null)[];
  };
}

export const fetchOpenMeteo = async (lat: number, lon: number): Promise<HourPoint[]> => {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    hourly:
      "temperature_2m,apparent_temperature,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,uv_index,weather_code",
    timeformat: "unixtime",
    timezone: "GMT",
    // A week ahead for the day picker, plus a day of slack across time zones
    forecast_days: "8",
    // The past week tells us what people here are used to (see the baseline in forecast.ts)
    past_days: "7",
    wind_speed_unit: "kmh",
  });
  const data = await getJson<OpenMeteoResponse>(`https://api.open-meteo.com/v1/forecast?${params}`);
  const h = data.hourly;
  const hours: HourPoint[] = [];
  h.time.forEach((t, i) => {
    const temp = h.temperature_2m[i];
    if (temp == null) return;
    hours.push({
      t,
      temp,
      feels: h.apparent_temperature[i],
      pop: h.precipitation_probability[i],
      precip: h.precipitation[i],
      wind: h.wind_speed_10m[i],
      gust: h.wind_gusts_10m[i],
      uv: h.uv_index[i],
      sky: skyFromWmo(h.weather_code[i] ?? 3),
    });
  });
  return hours;
};

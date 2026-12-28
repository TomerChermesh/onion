import { HourPoint, Sky } from "../../shared/types";
import { getJson } from "../http";

// Dark Sky style icons: https://docs.pirateweather.net/en/latest/API/#icon
const skyFromIcon = (icon: string, intensity: number): Sky => {
  if (icon.includes("thunder")) return "storm";
  if (icon.includes("snow") || icon.includes("sleet")) return "snow";
  if (icon.includes("rain")) return intensity < 0.5 ? "drizzle" : "rain";
  if (icon === "fog") return "fog";
  if (icon.startsWith("clear")) return "clear";
  if (icon.startsWith("partly")) return "partly";
  return "cloudy";
};

interface PwHour {
  time: number;
  icon: string;
  temperature: number;
  apparentTemperature?: number;
  precipProbability?: number;
  precipIntensity?: number;
  windSpeed?: number;
  windGust?: number;
  uvIndex?: number;
}

export const fetchPirateWeather = async (lat: number, lon: number, apiKey: string): Promise<HourPoint[]> => {
  // units=ca: °C, km/h, mm/h
  const url = `https://api.pirateweather.net/forecast/${encodeURIComponent(apiKey)}/${lat},${lon}?units=ca&exclude=currently,minutely,daily,alerts&extend=hourly`;
  const data = await getJson<{ hourly: { data: PwHour[] } }>(url);
  return data.hourly.data.map((h) => ({
    t: h.time,
    temp: h.temperature,
    feels: h.apparentTemperature ?? null,
    pop: h.precipProbability == null ? null : Math.round(h.precipProbability * 100),
    precip: h.precipIntensity ?? null,
    wind: h.windSpeed ?? null,
    gust: h.windGust ?? null,
    uv: h.uvIndex ?? null,
    sky: skyFromIcon(h.icon ?? "", h.precipIntensity ?? 0),
  }));
};

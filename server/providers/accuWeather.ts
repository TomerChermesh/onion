import { HourPoint, Sky } from "../../shared/types";
import { cached } from "../cache";
import { getJson } from "../http";

const BASE = "https://dataservice.accuweather.com";

// Icon numbers: https://developer.accuweather.com/weather-icons
const skyFromIcon = (icon: number): Sky => {
  if ([1, 2, 30, 31, 33, 34].includes(icon)) return "clear";
  if ([3, 4, 35, 36].includes(icon)) return "partly";
  if ([5, 11, 37].includes(icon)) return "fog";
  if ([15, 16, 17, 41, 42].includes(icon)) return "storm";
  if ([12, 13, 14, 18, 39, 40].includes(icon)) return "rain";
  if ((icon >= 19 && icon <= 29) || icon === 43 || icon === 44) return "snow";
  return "cloudy";
};

interface AccuHour {
  EpochDateTime: number;
  WeatherIcon: number;
  Temperature: { Value: number };
  RealFeelTemperature?: { Value: number };
  PrecipitationProbability?: number;
  TotalLiquid?: { Value: number };
  Wind?: { Speed?: { Value: number } };
  WindGust?: { Speed?: { Value: number } };
  UVIndex?: number;
}

export const fetchAccuWeather = async (lat: number, lon: number, apiKey: string): Promise<HourPoint[]> => {
  const init = { headers: { Authorization: `Bearer ${apiKey}` } };
  const auth = `apikey=${encodeURIComponent(apiKey)}`;

  // AccuWeather forecasts by location key, so look that up first. It never changes for a place.
  const locationKey = await cached(`accu-key:${lat},${lon}`, 60 * 60 * 24 * 30, async () => {
    const place = await getJson<{ Key: string }>(
      `${BASE}/locations/v1/cities/geoposition/search?q=${lat},${lon}&${auth}`,
      init
    );
    return place.Key;
  });

  // The free tier includes the next 12 hours only
  const data = await getJson<AccuHour[]>(
    `${BASE}/forecasts/v1/hourly/12hour/${encodeURIComponent(locationKey)}?metric=true&details=true&${auth}`,
    init
  );
  return data.map((h) => ({
    t: h.EpochDateTime,
    temp: h.Temperature.Value,
    feels: h.RealFeelTemperature?.Value ?? null,
    pop: h.PrecipitationProbability ?? null,
    precip: h.TotalLiquid?.Value ?? null,
    wind: h.Wind?.Speed?.Value ?? null,
    gust: h.WindGust?.Speed?.Value ?? null,
    uv: h.UVIndex ?? null,
    sky: skyFromIcon(h.WeatherIcon),
  }));
};

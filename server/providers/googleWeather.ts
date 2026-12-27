import { HourPoint, Sky } from "../../shared/types";
import { getJson } from "../http";

// Condition types: https://developers.google.com/maps/documentation/weather/weather-condition-icons
const skyFromType = (type: string): Sky => {
  if (type.includes("THUNDER")) return "storm";
  if (type.includes("SNOW") || type.includes("HAIL") || type.includes("SLEET")) return "snow";
  if (type.startsWith("LIGHT_RAIN") || type === "CHANCE_OF_SHOWERS" || type === "LIGHT_RAIN_SHOWERS") return "drizzle";
  if (type.includes("RAIN") || type.includes("SHOWERS")) return "rain";
  if (type.includes("FOG") || type.includes("HAZE")) return "fog";
  if (type === "CLEAR" || type === "MOSTLY_CLEAR") return "clear";
  if (type === "PARTLY_CLOUDY") return "partly";
  return "cloudy";
};

interface GoogleHour {
  interval: { startTime: string };
  temperature?: { degrees?: number };
  feelsLikeTemperature?: { degrees?: number };
  precipitation?: { probability?: { percent?: number }; qpf?: { quantity?: number } };
  wind?: { speed?: { value?: number }; gust?: { value?: number } };
  uvIndex?: number;
  weatherCondition?: { type?: string };
}

interface GoogleResponse {
  forecastHours?: GoogleHour[];
  nextPageToken?: string;
}

export const fetchGoogleWeather = async (lat: number, lon: number, key: string): Promise<HourPoint[]> => {
  const hours: HourPoint[] = [];
  let pageToken: string | undefined;

  // 48 hours covers today and tomorrow; Google pages 24 hours at a time by default
  for (let page = 0; page < 3; page++) {
    const params = new URLSearchParams({
      key,
      "location.latitude": String(lat),
      "location.longitude": String(lon),
      hours: "48",
      pageSize: "24",
      unitsSystem: "METRIC",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const data = await getJson<GoogleResponse>(`https://weather.googleapis.com/v1/forecast/hours:lookup?${params}`);

    for (const h of data.forecastHours ?? []) {
      const temp = h.temperature?.degrees;
      if (temp == null) continue;
      hours.push({
        t: Math.floor(Date.parse(h.interval.startTime) / 1000),
        temp,
        feels: h.feelsLikeTemperature?.degrees ?? null,
        pop: h.precipitation?.probability?.percent ?? null,
        precip: h.precipitation?.qpf?.quantity ?? null,
        wind: h.wind?.speed?.value ?? null,
        gust: h.wind?.gust?.value ?? null,
        uv: h.uvIndex ?? null,
        sky: skyFromType(h.weatherCondition?.type ?? "CLOUDY"),
      });
    }
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return hours;
};

import { HourPoint, Sky, SourceId } from "../shared/types";

// Local development only (ONION_MOCK=1 in .env.local): believable winter-day data
// so the UI can be built and screenshotted without network access. Never enabled in production.

const OFFSET: Record<SourceId, number> = {
  "open-meteo": 0,
  "met-norway": -0.8,
  weatherapi: 0.3,
  pirate: -0.4,
  nws: 0.2,
  google: 0.6,
  accuweather: 1.1,
};

export const mockHours = (id: SourceId, lat: number, lon: number): HourPoint[] => {
  const start = Math.floor(Date.now() / 3_600_000) * 3600 - 6 * 3600;
  const seed = (lat * 7 + lon * 3) % 2;
  const hours: HourPoint[] = [];
  for (let i = -24 * 7; i < 60; i++) {
    const t = start + i * 3600;
    const local = new Date(t * 1000).getHours();
    // Coldest near 6:00, warmest near 14:00
    const curve = Math.cos(((local - 14) / 24) * 2 * Math.PI);
    const temp = 13.5 + seed + 5 * curve + OFFSET[id];
    const rainy = local >= 18 && local <= 22;
    const sky: Sky = rainy ? "drizzle" : local >= 10 && local <= 15 ? "partly" : local < 7 || local > 19 ? "clear" : "cloudy";
    hours.push({
      t,
      temp: Math.round(temp * 10) / 10,
      feels: Math.round((temp - 1.5 - (rainy ? 1 : 0)) * 10) / 10,
      pop: rainy ? 45 + (id === "met-norway" ? 10 : 0) : 10,
      precip: rainy ? 0.4 : 0,
      wind: 14 + (rainy ? 14 : 0),
      gust: 24 + (rainy ? 22 : 0),
      uv: local >= 9 && local <= 15 ? 3 : 0,
      sky,
    });
  }
  return hours;
};

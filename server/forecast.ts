import { ForecastResponse, HourPoint, PointForecast, SourceId, SourceResult } from "../shared/types";
import { cached } from "./cache";
import { Env } from "./env";
import { round } from "./http";
import { mockHours } from "./mock";
import { fetchAccuWeather } from "./providers/accuWeather";
import { fetchGoogleWeather } from "./providers/googleWeather";
import { fetchMetNorway } from "./providers/metNorway";
import { fetchOpenMeteo } from "./providers/openMeteo";

const MAX_POINTS = 6;

/** Which sources this deployment can use. The two keyless ones are always on. */
export const enabledSources = (env: Env): SourceId[] => {
  // Sample data in local development stands in for every source, keyed or not
  if (env.ONION_MOCK) return ["open-meteo", "met-norway", "google", "accuweather"];
  const list: SourceId[] = ["open-meteo", "met-norway"];
  if (env.GOOGLE_WEATHER_API_KEY) list.push("google");
  if (env.ACCUWEATHER_API_KEY) list.push("accuweather");
  return list;
};

// AccuWeather's free tier has a small daily quota, so it is cached longer than the others
const TTL: Record<SourceId, number> = {
  "open-meteo": 30 * 60,
  "met-norway": 30 * 60,
  google: 30 * 60,
  accuweather: 90 * 60,
};

const load = (id: SourceId, lat: number, lon: number, env: Env): Promise<HourPoint[]> => {
  if (env.ONION_MOCK) return Promise.resolve(mockHours(id, lat, lon));
  switch (id) {
    case "open-meteo":
      return fetchOpenMeteo(lat, lon);
    case "met-norway":
      return fetchMetNorway(lat, lon);
    case "google":
      return fetchGoogleWeather(lat, lon, env.GOOGLE_WEATHER_API_KEY!);
    case "accuweather":
      return fetchAccuWeather(lat, lon, env.ACCUWEATHER_API_KEY!);
  }
};

const fetchSource = async (id: SourceId, lat: number, lon: number, env: Env): Promise<SourceResult> => {
  try {
    const hours = await cached(`fc:${id}:${lat},${lon}`, TTL[id], () => load(id, lat, lon, env));
    return { id, ok: hours.length > 0, hours };
  } catch (error) {
    console.error(`forecast source ${id} failed:`, error);
    return { id, ok: false, hours: [], error: "unavailable" };
  }
};

const isCoord = (v: unknown, limit: number): v is number => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= limit;

export const handleForecast = async (body: unknown, env: Env): Promise<Response> => {
  const raw = (body as { points?: unknown })?.points;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_POINTS) {
    return Response.json({ error: "bad_points" }, { status: 400 });
  }

  const points: { lat: number; lon: number }[] = [];
  for (const p of raw) {
    const { lat, lon } = (p ?? {}) as { lat?: unknown; lon?: unknown };
    if (!isCoord(lat, 90) || !isCoord(lon, 180)) return Response.json({ error: "bad_points" }, { status: 400 });
    // ~1 km grid: plenty for weather, better for privacy and for the cache hit rate
    points.push({ lat: round(lat, 2), lon: round(lon, 2) });
  }

  const sources = enabledSources(env);
  const result: PointForecast[] = await Promise.all(
    points.map(async ({ lat, lon }) => ({
      lat,
      lon,
      sources: await Promise.all(sources.map((id) => fetchSource(id, lat, lon, env))),
    }))
  );
  const payload: ForecastResponse = { points: result };
  return Response.json(payload);
};

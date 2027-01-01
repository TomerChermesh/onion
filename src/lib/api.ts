import { AppConfig, ForecastResponse, GeoPlace, SourceId } from "../../shared/types";

const get = async <T>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as T;
};

export const fetchConfig = () => get<AppConfig>("/api/config");

export const fetchForecast = async (points: { lat: number; lon: number }[], off: SourceId[]): Promise<ForecastResponse> => {
  const r = await fetch("/api/forecast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ points, off }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as ForecastResponse;
};

export const searchPlaces = (q: string, lang: string, near?: { lat: number; lon: number } | null) =>
  get<{ places: GeoPlace[] }>(
    `/api/geocode?q=${encodeURIComponent(q)}&lang=${lang}${near ? `&lat=${near.lat.toFixed(2)}&lon=${near.lon.toFixed(2)}` : ""}`,
  ).then((r) => r.places);

export const reversePlace = (lat: number, lon: number, lang: string) =>
  get<{ place: GeoPlace }>(`/api/reverse?lat=${lat}&lon=${lon}&lang=${lang}`).then((r) => r.place);

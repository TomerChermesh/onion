import { GeoPlace } from "../shared/types";
import { cached } from "./cache";
import { Env } from "./env";
import { getJson, round } from "./http";

// OpenStreetMap Nominatim. Usage policy: https://operations.osmfoundation.org/policies/nominatim/
const BASE = "https://nominatim.openstreetmap.org";

interface NominatimPlace {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
}

const toPlace = (p: NominatimPlace): GeoPlace => {
  const parts = p.display_name.split(",").map((s) => s.trim());
  const name = p.name || parts[0];
  return {
    name,
    detail: parts.filter((s) => s !== name).slice(0, 3).join(", "),
    lat: Number(p.lat),
    lon: Number(p.lon),
  };
};

const lang = (value: string | null) => (value === "he" ? "he" : "en");

const MOCK: GeoPlace[] = [
  { name: "Tel Aviv-Yafo", detail: "Tel Aviv District, Israel", lat: 32.08, lon: 34.78 },
  { name: "Jerusalem", detail: "Jerusalem District, Israel", lat: 31.77, lon: 35.21 },
  { name: "Herzliya", detail: "Tel Aviv District, Israel", lat: 32.16, lon: 34.84 },
];

export const handleGeocode = async (url: URL, env: Env): Promise<Response> => {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  if (q.length < 2) return Response.json({ places: [] });
  if (env.ONION_MOCK) return Response.json({ places: MOCK.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()[0])) });

  const language = lang(url.searchParams.get("lang"));
  const places = await cached(`geo:${language}:${q.toLowerCase()}`, 60 * 60 * 24 * 7, async () => {
    const params = new URLSearchParams({ q, format: "jsonv2", limit: "5", "accept-language": language });
    const data = await getJson<NominatimPlace[]>(`${BASE}/search?${params}`);
    return data.map(toPlace);
  });
  return Response.json({ places });
};

export const handleReverse = async (url: URL, env: Env): Promise<Response> => {
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: "bad_point" }, { status: 400 });
  }
  if (env.ONION_MOCK) return Response.json({ place: { ...MOCK[0], lat, lon } });

  const language = lang(url.searchParams.get("lang"));
  const rlat = round(lat, 2);
  const rlon = round(lon, 2);
  const place = await cached(`rev2:${language}:${rlat},${rlon}`, 60 * 60 * 24 * 7, async () => {
    const params = new URLSearchParams({
      lat: String(rlat),
      lon: String(rlon),
      format: "jsonv2",
      zoom: "14",
      "accept-language": language,
    });
    const data = await getJson<NominatimPlace & { address?: Record<string, string> }>(`${BASE}/reverse?${params}`);
    const a = data.address ?? {};
    // A house number or postcode is no name for a place, so skip any part that's only digits
    const words = data.display_name.split(",").map((s) => s.trim()).filter((s) => s && !/^[\d\s-]+$/.test(s));
    const name =
      a.suburb || a.neighbourhood || a.city || a.town || a.village || a.municipality || a.road || data.name || words[0] || "";
    return { name, detail: a.city || a.town || a.country || "", lat: rlat, lon: rlon } satisfies GeoPlace;
  });
  return Response.json({ place });
};

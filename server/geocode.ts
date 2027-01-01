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

// Reverse lookups in the local test server
const MOCK: GeoPlace[] = [
  { name: "Tel Aviv-Yafo", detail: "Tel Aviv District, Israel", lat: 32.08, lon: 34.78 },
  { name: "Jerusalem", detail: "Jerusalem District, Israel", lat: 31.77, lon: 35.21 },
  { name: "Herzliya", detail: "Tel Aviv District, Israel", lat: 32.16, lon: 34.84 },
];

// ---- Search: several free sources together, ranked like a search engine ----
//
// - Open-Meteo geocoding (GeoNames): matches the start of names ("רמת ה" finds רמת השרון), knows
//   towns, villages and neighbourhoods in Hebrew and English, with population for ranking
// - Photon (komoot, OpenStreetMap): search-as-you-type for streets, addresses and places
// - Nominatim: a fallback for full addresses when Photon doesn't answer
// Each source fails on its own; whatever answers is merged, de-duplicated and ranked.

interface OmPlace {
  name: string;
  latitude: number;
  longitude: number;
  feature_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  population?: number;
}
interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    type?: string;
    osm_key?: string;
    osm_value?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}
type Hit = GeoPlace & { pop: number; src: string };

const HEBREW = /[\u0590-\u05FF]/;
/** Lower case, no niqqud, no punctuation, one space: for comparing names */
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[״"'׳`’\-–.,()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = Math.PI / 180;
  const x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.sqrt(x * x + y * y) * 6371;
};

const omKind = (code = ""): GeoPlace["kind"] => (code.startsWith("PPLX") ? "area" : code.startsWith("PPL") ? "city" : "poi");

const fromOpenMeteo = async (q: string, language: string): Promise<Hit[]> => {
  const params = new URLSearchParams({ name: q, count: "10", language, format: "json" });
  const data = await getJson<{ results?: OmPlace[] }>(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {}, 4000);
  return (data.results ?? []).map((p) => ({
    name: p.name,
    detail: [p.admin2 && p.admin2 !== p.name ? p.admin2 : "", p.admin1, p.country].filter(Boolean).slice(0, 2).join(", "),
    lat: p.latitude,
    lon: p.longitude,
    kind: omKind(p.feature_code),
    pop: p.population ?? 0,
    src: "om",
  }));
};

const photonKind = (p: PhotonFeature["properties"]): GeoPlace["kind"] => {
  if (p.housenumber) return "address";
  if (p.osm_key === "highway" || p.type === "street") return "street";
  if (p.type === "city" || p.osm_value === "city" || p.osm_value === "town" || p.osm_value === "village") return "city";
  if (p.type === "district" || p.type === "locality" || p.osm_value === "suburb" || p.osm_value === "neighbourhood") return "area";
  return "poi";
};

const fromPhoton = async (q: string, near: { lat: number; lon: number } | null): Promise<Hit[]> => {
  const params = new URLSearchParams({ q, limit: "10", lang: "default" });
  if (near) (params.set("lat", String(round(near.lat, 2))), params.set("lon", String(round(near.lon, 2))));
  const data = await getJson<{ features?: PhotonFeature[] }>(`https://photon.komoot.io/api/?${params}`, {}, 3000);
  return (data.features ?? []).flatMap((f) => {
    const p = f.properties;
    const kind = photonKind(p);
    const name = kind === "address" ? `${p.street ?? p.name ?? ""} ${p.housenumber}`.trim() : p.name || p.street || "";
    if (!name) return [];
    const place = p.city && p.city !== name ? p.city : p.district && p.district !== name ? p.district : p.county;
    return [
      {
        name,
        detail: [kind === "street" || kind === "address" || kind === "poi" ? place : p.state, p.country].filter(Boolean).join(", "),
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        kind,
        pop: 0,
        src: "photon",
      },
    ];
  });
};

const fromNominatim = async (q: string, language: string): Promise<Hit[]> => {
  const params = new URLSearchParams({ q, format: "jsonv2", limit: "6", addressdetails: "1", "accept-language": language });
  const data = await getJson<(NominatimPlace & { address?: Record<string, string>; addresstype?: string })[]>(`${BASE}/search?${params}`, {}, 4000);
  return data.map((p) => {
    const a = p.address ?? {};
    const town = a.city || a.town || a.village || a.municipality || "";
    const area = a.suburb || a.neighbourhood || a.quarter || "";
    // An address reads as "street number", not as the house number alone
    if (a.road && a.house_number && (!p.name || p.name === a.house_number))
      return { name: `${a.road} ${a.house_number}`, detail: [area, town].filter(Boolean).join(", "), lat: Number(p.lat), lon: Number(p.lon), kind: "address" as const, pop: 0, src: "nominatim" };
    if (p.addresstype === "road" || (a.road && p.name === a.road))
      return { name: a.road ?? p.name ?? "", detail: [town, a.country].filter(Boolean).join(", "), lat: Number(p.lat), lon: Number(p.lon), kind: "street" as const, pop: 0, src: "nominatim" };
    const place = toPlace(p);
    return { ...place, detail: [a.road && a.house_number ? `${a.road} ${a.house_number}` : area, town].filter(Boolean).join(", ") || place.detail, kind: "poi" as const, pop: 0, src: "nominatim" };
  });
};

const KIND_SCORE: Record<NonNullable<GeoPlace["kind"]>, number> = { city: 30, area: 18, address: 16, street: 12, poi: 6 };

/** Rank like a search engine: how well the name matches what's typed, what kind of place, size, nearness */
const rank = (hits: Hit[], q: string, near: { lat: number; lon: number } | null): GeoPlace[] => {
  const nq = norm(q);
  const scored = hits
    .map((h) => {
      const n = norm(h.name);
      const text = n === nq ? 120 : n.startsWith(nq) ? 100 : n.split(" ").some((w) => w.startsWith(nq)) ? 75 : n.includes(nq) ? 50 : 20;
      const size = h.pop ? Math.log10(h.pop + 1) * 6 : 0;
      const close = near ? Math.max(0, 25 - km(near, h) / 8) : 0;
      return { h, score: text + KIND_SCORE[h.kind ?? "poi"] + size + close };
    })
    .sort((a, b) => b.score - a.score);
  // The same place from two sources (same name, within 3 km) shows once
  const out: Hit[] = [];
  for (const { h } of scored) if (!out.some((o) => norm(o.name) === norm(h.name) && km(o, h) < 3)) out.push(h);
  return out.slice(0, 8).map(({ pop: _pop, src: _src, ...p }) => p);
};

const MOCK_SEARCH: GeoPlace[] = [
  { name: "רמת השרון", detail: "תל אביב, ישראל", lat: 32.1459, lon: 34.83859, kind: "city" },
  { name: "רמת הדר", detail: "מחוז המרכז, ישראל", lat: 32.14255, lon: 34.88147, kind: "city" },
  { name: "רמת השופט", detail: "מחוז הצפון, ישראל", lat: 32.6115, lon: 35.09563, kind: "city" },
  { name: "רמת הנשיא", detail: "בת ים, ישראל", lat: 32.01249, lon: 34.75736, kind: "area" },
  { name: "רמת החייל", detail: "תל אביב-יפו, ישראל", lat: 32.11, lon: 34.84, kind: "area" },
  { name: "רמת הגולן", detail: "ישראל", lat: 33.0, lon: 35.75, kind: "area" },
  { name: "רחוב רמת הגולן", detail: "ירושלים, ישראל", lat: 31.8, lon: 35.22, kind: "street" },
  { name: "Tel Aviv-Yafo", detail: "Tel Aviv District, Israel", lat: 32.08, lon: 34.78, kind: "city" },
  { name: "Jerusalem", detail: "Jerusalem District, Israel", lat: 31.77, lon: 35.21, kind: "city" },
  { name: "Herzliya", detail: "Tel Aviv District, Israel", lat: 32.16, lon: 34.84, kind: "city" },
];

export const handleGeocode = async (url: URL, env: Env): Promise<Response> => {
  const q = (url.searchParams.get("q") ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (q.length < 2) return Response.json({ places: [] });
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const near = url.searchParams.has("lat") && Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
  if (env.ONION_MOCK) {
    const nq = norm(q);
    return Response.json({ places: MOCK_SEARCH.filter((p) => norm(p.name).split(" ").some((w, i, all) => all.slice(i).join(" ").startsWith(nq))) });
  }

  // Search in the language the query is typed in, whatever the app's language
  const language = HEBREW.test(q) ? "he" : lang(url.searchParams.get("lang"));
  const area = near ? `${round(near.lat, 1)},${round(near.lon, 1)}` : "-";
  const places = await cached(`geo4:${language}:${area}:${norm(q)}`, 60 * 60 * 24 * 3, async () => {
    const [om, ph] = await Promise.allSettled([fromOpenMeteo(q, language), fromPhoton(q, near)]);
    const hits = [...(om.status === "fulfilled" ? om.value : []), ...(ph.status === "fulfilled" ? ph.value : [])];
    // When Photon doesn't answer, streets and addresses come from Nominatim: for anything with a
    // number, or when the towns and neighbourhoods found are few
    const few = (om.status === "fulfilled" ? om.value.length : 0) < 3;
    if (ph.status === "rejected" && q.length >= 3 && (/\d/.test(q) || few)) hits.push(...(await fromNominatim(q, language).catch(() => [])));
    return rank(hits, q, near);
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

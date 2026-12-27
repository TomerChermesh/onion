export const USER_AGENT = "Onion/1.0 (+https://github.com/TomerChermesh/onion)";

/** fetch with a timeout and a JSON body, throwing on non-2xx so each source fails on its own */
export const getJson = async <T>(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
};

export const round = (value: number, digits: number) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

/** Apparent temperature (Steadman / BoM), the same formula Open-Meteo uses. Wind in m/s. */
export const apparentTemp = (temp: number, humidity: number | null, windMs: number | null): number | null => {
  if (humidity == null || windMs == null) return null;
  const e = (humidity / 100) * 6.105 * Math.exp((17.27 * temp) / (237.7 + temp));
  return temp + 0.33 * e - 0.7 * windMs - 4;
};

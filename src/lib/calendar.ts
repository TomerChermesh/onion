// Google Calendar import, entirely in the browser: Google Identity Services gives a short-lived
// read-only token, we list that day's events, and keep only timed events that have a location.

const GSI_SRC = "https://accounts.google.com/gsi/client";
const SCOPE = "https://www.googleapis.com/auth/calendar.events.readonly";

interface TokenResponse {
  access_token?: string;
  error?: string;
}

interface TokenClient {
  requestAccessToken: (opts?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (cfg: {
            client_id: string;
            scope: string;
            callback: (r: TokenResponse) => void;
            error_callback?: (e: { type: string }) => void;
          }) => TokenClient;
        };
      };
    };
  }
}

let scriptPromise: Promise<void> | null = null;

const loadGsi = () => {
  if (window.google?.accounts) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = GSI_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("gsi_load_failed"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
};

let cachedToken: { value: string; expires: number } | null = null;

const getToken = async (clientId: string): Promise<string> => {
  if (cachedToken && cachedToken.expires > Date.now()) return cachedToken.value;
  await loadGsi();
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (r) => {
        if (!r.access_token) return reject(new Error(r.error ?? "no_token"));
        // Tokens last an hour; refresh a little early
        cachedToken = { value: r.access_token, expires: Date.now() + 50 * 60 * 1000 };
        resolve(r.access_token);
      },
      error_callback: (e) => reject(new Error(e.type)),
    });
    client.requestAccessToken();
  });
};

export interface CalendarEvent {
  title: string;
  location: string;
  start: Date;
  end: Date;
}

interface GoogleEvent {
  summary?: string;
  location?: string;
  status?: string;
  start?: { dateTime?: string };
  end?: { dateTime?: string };
}

export const readDayEvents = async (clientId: string, dayStart: Date): Promise<CalendarEvent[]> => {
  const token = await getToken(clientId);
  const end = new Date(dayStart);
  end.setDate(end.getDate() + 1);
  const params = new URLSearchParams({
    timeMin: dayStart.toISOString(),
    timeMax: end.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "50",
  });
  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 401) cachedToken = null;
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = (await r.json()) as { items?: GoogleEvent[] };

  return (data.items ?? [])
    .filter((e) => e.status !== "cancelled" && e.location?.trim() && e.start?.dateTime && e.end?.dateTime)
    .map((e) => ({
      title: e.summary?.trim() || e.location!.trim(),
      location: e.location!.trim(),
      start: new Date(e.start!.dateTime!),
      end: new Date(e.end!.dateTime!),
    }));
};

export const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** Forget the token and ask Google to revoke Onion's access */
export const disconnectCalendar = () => {
  const token = cachedToken?.value;
  cachedToken = null;
  const oauth2 = window.google?.accounts.oauth2 as unknown as { revoke?: (t: string, cb?: () => void) => void } | undefined;
  if (token && oauth2?.revoke) oauth2.revoke(token);
};

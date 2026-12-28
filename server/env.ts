/** The slice of Cloudflare's D1 API that Onion uses */
export interface D1Like {
  prepare: (sql: string) => {
    bind: (...values: unknown[]) => {
      first: <T>() => Promise<T | null>;
      run: () => Promise<unknown>;
      all: <T>() => Promise<{ results: T[] }>;
    };
  };
}

export interface Env {
  /** D1 database binding for feedback. Optional: without it the feedback form says it's unavailable. */
  FEEDBACK_DB?: D1Like;
  /** Secret mixed into the sender hash used for rate limiting */
  FEEDBACK_SALT?: string;
  /** OAuth client ID for the Google Calendar import (public, sent to the browser) */
  GOOGLE_CLIENT_ID?: string;
  /** WeatherAPI.com key (free plan). Optional. */
  WEATHERAPI_KEY?: string;
  /** Pirate Weather key (free plan). Optional. */
  PIRATEWEATHER_KEY?: string;
  /** Feedback emails (all four needed): API token allowed to send email, the account it belongs to, and the addresses */
  EMAIL_API_TOKEN?: string;
  CF_ACCOUNT_ID?: string;
  FEEDBACK_TO?: string;
  FEEDBACK_FROM?: string;
  /** Morning reminders: VAPID keys for Web Push (the private one as a JWK JSON string), and the key the cron Worker sends */
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_JWK?: string;
  VAPID_SUBJECT?: string;
  TICK_KEY?: string;
  /** Local development only: serve generated sample data instead of calling providers */
  ONION_MOCK?: string;
}

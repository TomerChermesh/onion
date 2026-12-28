/** The slice of Cloudflare's D1 API that Onion uses */
export interface D1Like {
  prepare: (sql: string) => {
    bind: (...values: unknown[]) => {
      first: <T>() => Promise<T | null>;
      run: () => Promise<unknown>;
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
  /** Google Maps Platform key with the Weather API enabled. Optional. */
  GOOGLE_WEATHER_API_KEY?: string;
  /** WeatherAPI.com key (free plan). Optional. */
  WEATHERAPI_KEY?: string;
  /** Pirate Weather key (free plan). Optional. */
  PIRATEWEATHER_KEY?: string;
  /** AccuWeather Core Weather key. Optional. */
  ACCUWEATHER_API_KEY?: string;
  /** Feedback emails (all four needed): API token allowed to send email, the account it belongs to, and the addresses */
  EMAIL_API_TOKEN?: string;
  CF_ACCOUNT_ID?: string;
  FEEDBACK_TO?: string;
  FEEDBACK_FROM?: string;
  /** Local development only: serve generated sample data instead of calling providers */
  ONION_MOCK?: string;
}

export interface Env {
  /** OAuth client ID for the Google Calendar import (public, sent to the browser) */
  GOOGLE_CLIENT_ID?: string;
  /** Google Maps Platform key with the Weather API enabled. Optional. */
  GOOGLE_WEATHER_API_KEY?: string;
  /** AccuWeather Core Weather key. Optional. */
  ACCUWEATHER_API_KEY?: string;
  /** Local development only: serve generated sample data instead of calling providers */
  ONION_MOCK?: string;
}

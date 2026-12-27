import { SourceId } from "../../shared/types";
import { Bottom, Extra, Layer, Outfit, Shoes, Top } from "./recommend";
import { Lang } from "./plan";

// Hebrew copy avoids gendered imperatives ("כדאי לקחת", not "קח/קחי").

const he = {
  dir: "rtl" as const,
  tagline: "מה ללבוש, לפי התחזית והלו״ז שלך",
  today: "היום",
  tomorrow: "מחר",
  dayLabel: "איזה יום",
  feelLabel: "בדרך כלל",
  feel: { cold: "קר לי", normal: "רגיל", warm: "חם לי" },
  dialHint: "אפשר לסובב",
  langSwitch: "English",
  count: (n: number) => (n === 1 ? "יום של שכבה אחת" : `יום של ${n} שכבות`),
  topBottom: {
    tank: { shorts: "גופייה ומכנס קצר", pants: "גופייה ומכנס ארוך" },
    tee: { shorts: "חולצה קצרה ומכנס קצר", pants: "חולצה קצרה ומכנס ארוך" },
    long: { shorts: "חולצה ארוכה ומכנס קצר", pants: "חולצה ארוכה ומכנס ארוך" },
  } satisfies Record<Top, Record<Bottom, string>>,
  topName: { tank: "גופייה", tee: "חולצה קצרה", long: "חולצה ארוכה" } satisfies Record<Top, string>,
  bottomName: { shorts: "מכנס קצר", pants: "מכנס ארוך" } satisfies Record<Bottom, string>,
  layer: { overshirt: "שכבה דקה", sweater: "סווטשרט", jacket: "ז'קט", coat: "מעיל" } satisfies Record<Layer, string>,
  and: (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ו${items.at(-1)}`),
  noLayers: "בלי שכבות מעל, וזהו.",
  onTop: (list: string) => `ומעל: ${list}.`,
  // a/b are the coldest and warmest moments, in time order
  carry: (list: string, a: string, aAt: string, b: string, bAt: string) =>
    `כדאי לקחת ${list}. ב-${aAt} מרגיש כמו ${a}, וב-${bAt} כמו ${b}.`,
  shoes: (s: Shoes, wet: boolean) =>
    ({ flipflops: "כפכפים", sneakers: "נעליים סגורות", boots: wet ? "נעליים שלא נרטבות" : "מגפיים" })[s],
  extra: {
    umbrella: "מטרייה",
    sunglasses: "משקפי שמש",
    cap: "כובע",
    sunscreen: "קרם הגנה",
    scarf: "צעיף",
    beanie: "כובע צמר",
  } satisfies Record<Extra, string>,
  slot: { top: "למטה", layers: "שכבות", bottom: "מכנס", shoes: "נעליים", extras: "לא לשכוח" },
  none: "אין",
  coldest: "הכי קר",
  warmest: "הכי חם",
  rain: "גשם",
  at: (time: string, place: string) => `ב-${time}, ${place}`,
  feelsRange: (a: string, b: string) => `מרגיש ${a} עד ${b}`,
  rainUpTo: (p: number) => `גשם עד ${p}%`,
  noRain: "בלי גשם",
  sourcesLine: (n: number, spread: string) => `${n} מקורות, הפרש של עד ${spread}`,
  disagree: "המקורות לא מסכימים היום בכמה מעלות, אז ההמלצה הולכת לפי האמצע.",
  sourceDown: (name: string) => `${name} לא ענה הפעם, ההמלצה בלעדיו.`,
  loading: "בודקים מה קורה בחוץ…",
  loadError: "לא הצלחנו להביא תחזית.",
  retry: "לנסות שוב",
  noHours: "אין תחזית לשעות האלה. אולי הן כבר עברו?",
  planTitle: "הלו״ז שלך",
  planHint: "איפה תהיה ומתי. כל מקום מקבל תחזית משלו.",
  addStop: "הוספת מקום",
  useLocation: "המיקום שלי",
  locating: "מאתרים…",
  locationDenied: "אין גישה למיקום. אפשר לחפש מקום ידנית.",
  importCal: "ייבוא מ-Google Calendar",
  importing: "קוראים את היומן…",
  calNotSet: "ייבוא מהיומן עוד לא מחובר באתר הזה.",
  calNone: "אין ביומן אירועים עם מיקום ביום הזה.",
  calAdded: (n: number) => (n === 1 ? "נוסף אירוע אחד מהיומן." : `נוספו ${n} אירועים מהיומן.`),
  calSkipped: (names: string) => `לא מצאנו את המקום של: ${names}.`,
  calError: "לא הצלחנו לקרוא את היומן.",
  fromCal: "מהיומן",
  from: "מ-",
  to: "עד",
  placeSearch: "חיפוש מקום או כתובת",
  noPlaces: "לא נמצא מקום כזה. אפשר לנסות שם עיר.",
  removeStop: (name: string) => `הסרת ${name}`,
  minOneStop: "צריך לפחות מקום אחד",
  maxStops: "עד 6 מקומות ביום",
  howTitle: "איך Onion מחליט",
  how: [
    "לכל מקום בלו״ז, Onion מבקש מכל מקורות התחזית את השעות שבהן תהיה שם, ולוקח את הערך האמצעי בכל שעה. ככה תחזית אחת מוזרה לא מושכת את כל ההמלצה.",
    "השעה הכי חמה קובעת מה לובשים למטה, והשעה הכי קרה קובעת כמה שכבות עולות מעל. כשהפער גדול, השכבות הן כאלה שאפשר להוריד.",
    "הסף מחושב לפי הטמפרטורה המורגשת ומכוון לאקלים ים־תיכוני. אם תמיד קר לך או חם לך, אפשר לכוון את זה למעלה.",
  ],
  sourcesTitle: "מקורות התחזית",
  sourceOn: "פעיל",
  sourceOff: "לא מחובר באתר הזה",
  disclaimerTitle: "חשוב לדעת",
  disclaimers: [
    "התחזיות מגיעות מספקים חיצוניים ויכולות לטעות. ההמלצות של Onion הן כיוון כללי ולא ייעוץ. לפני יציאה במזג אוויר קיצוני כדאי לבדוק את ההנחיות הרשמיות.",
    "הלו״ז נשמר רק בדפדפן הזה. כדי להביא תחזית, המיקומים נשלחים לשרת שלנו מעוגלים לבערך קילומטר, ומשם לספקי התחזית. חיפוש מקומות עובר דרך OpenStreetMap.",
    "ביבוא מהיומן, האירועים נקראים בדפדפן בלבד. רק המיקום של כל אירוע נשלח לחיפוש, והיומן לא נשמר אצלנו.",
    "Onion לא קשור ל-Google, ל-AccuWeather, ל-MET Norway או ל-Open-Meteo. Google ו-Google Calendar הם סימנים מסחריים של Google LLC. AccuWeather הוא סימן מסחרי של AccuWeather, Inc.",
  ],
  credits: "נתוני מזג האוויר מגיעים מ-Open-Meteo ומ-MET Norway ברישיון CC BY 4.0, ומ-Google Weather ומ-AccuWeather כשהם מחוברים. המקומות מ-OpenStreetMap, © התורמים שלו.",
  madeBy: "נבנה על ידי תומר חרמש",
  portfolio: "פורטפוליו",
  github: "קוד ב-GitHub",
};

type Copy = Omit<typeof he, "dir"> & { dir: "rtl" | "ltr" };

const en: Copy = {
  dir: "ltr",
  tagline: "What to wear, from the forecast and your plan",
  today: "Today",
  tomorrow: "Tomorrow",
  dayLabel: "Which day",
  feelLabel: "I usually feel",
  feel: { cold: "Cold", normal: "Just right", warm: "Warm" },
  dialHint: "Turn the dial",
  langSwitch: "עברית",
  count: (n) => (n === 1 ? "A one-layer day" : `A ${n}-layer day`),
  topBottom: {
    tank: { shorts: "Tank top and shorts", pants: "Tank top and long pants" },
    tee: { shorts: "T-shirt and shorts", pants: "T-shirt and long pants" },
    long: { shorts: "Long sleeves and shorts", pants: "Long sleeves and long pants" },
  },
  topName: { tank: "Tank top", tee: "T-shirt", long: "Long sleeves" },
  bottomName: { shorts: "Shorts", pants: "Long pants" },
  layer: { overshirt: "a light layer", sweater: "a sweatshirt", jacket: "a jacket", coat: "a coat" },

  and: (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`),
  noLayers: "Nothing on top. That's it.",
  onTop: (list) => `On top: ${list}.`,
  carry: (list, a, aAt, b, bAt) => `Bring ${list}. It feels like ${a} at ${aAt} and ${b} at ${bAt}.`,
  shoes: (s, wet) => ({ flipflops: "Flip-flops", sneakers: "Closed shoes", boots: wet ? "Shoes that can get wet" : "Boots" })[s],
  extra: {
    umbrella: "umbrella",
    sunglasses: "sunglasses",
    cap: "cap",
    sunscreen: "sunscreen",
    scarf: "scarf",
    beanie: "beanie",
  },
  slot: { top: "Underneath", layers: "Layers", bottom: "Bottoms", shoes: "Shoes", extras: "Don't forget" },
  none: "None",
  coldest: "Coldest",
  warmest: "Warmest",
  rain: "Rain",
  at: (time, place) => `at ${time}, ${place}`,
  feelsRange: (a, b) => `Feels ${a} to ${b}`,
  rainUpTo: (p) => `Rain up to ${p}%`,
  noRain: "No rain",
  sourcesLine: (n, spread) => `${n} sources, up to ${spread} apart`,
  disagree: "The sources are a few degrees apart today, so this follows the middle.",
  sourceDown: (name) => `${name} didn't answer this time, so it's left out.`,
  loading: "Checking outside…",
  loadError: "Couldn't load the forecast.",
  retry: "Try again",
  noHours: "No forecast for these hours. Have they already passed?",
  planTitle: "Your day",
  planHint: "Where you'll be and when. Each place gets its own forecast.",
  addStop: "Add a stop",
  useLocation: "Use my location",
  locating: "Finding you…",
  locationDenied: "No location access. You can search for a place instead.",
  importCal: "Import from Google Calendar",
  importing: "Reading your calendar…",
  calNotSet: "Calendar import isn't set up on this site yet.",
  calNone: "No events with a location on that day.",
  calAdded: (n) => (n === 1 ? "Added 1 event from your calendar." : `Added ${n} events from your calendar.`),
  calSkipped: (names) => `Couldn't find the place for: ${names}.`,
  calError: "Couldn't read your calendar.",
  fromCal: "From calendar",
  from: "From",
  to: "To",
  placeSearch: "Search a place or address",
  noPlaces: "No match. Try a city name.",
  removeStop: (name) => `Remove ${name}`,
  minOneStop: "You need at least one stop",
  maxStops: "Up to 6 stops a day",
  howTitle: "How Onion decides",
  how: [
    "For each place on your plan, Onion asks every forecast source for the hours you'll be there and takes the middle value for each hour. One odd forecast can't drag the whole answer.",
    "The warmest hour decides what goes underneath. The coldest hour decides how many layers go on top. When the gap is wide, those are layers you can take off.",
    "It works from feels-like temperature, tuned for a Mediterranean climate. If you always run cold or warm, set that above.",
  ],
  sourcesTitle: "Forecast sources",
  sourceOn: "On",
  sourceOff: "Not connected on this site",
  disclaimerTitle: "Good to know",
  disclaimers: [
    "Forecasts come from third-party providers and can be wrong. Onion's suggestions are a rough guide, not advice. In extreme weather, check official guidance before you go out.",
    "Your plan is saved in this browser only. To fetch forecasts, your places are sent to our server rounded to about 1 km, and from there to the weather providers. Place search goes through OpenStreetMap.",
    "Calendar import reads your events in the browser. Only each event's location is sent for lookup, and your calendar is not stored.",
    "Onion is not affiliated with Google, AccuWeather, MET Norway or Open-Meteo. Google and Google Calendar are trademarks of Google LLC. AccuWeather is a trademark of AccuWeather, Inc.",
  ],
  credits: "Weather data: Open-Meteo.com and MET Norway (CC BY 4.0), plus Google Weather and AccuWeather when connected. Places: © OpenStreetMap contributors.",
  madeBy: "Built by Tomer Chermesh",
  portfolio: "Portfolio",
  github: "Code on GitHub",
};

export const COPY: Record<Lang, Copy> = { he, en };
export type { Copy };

export const SOURCE_NAMES: Record<SourceId, string> = {
  "open-meteo": "Open-Meteo",
  "met-norway": "MET Norway",
  google: "Google Weather",
  accuweather: "AccuWeather",
};

export const SOURCE_LINKS: Record<SourceId, string> = {
  "open-meteo": "https://open-meteo.com/",
  "met-norway": "https://api.met.no/",
  google: "https://developers.google.com/maps/documentation/weather",
  accuweather: "https://www.accuweather.com/",
};

export const deg = (n: number) => `${Math.round(n)}°`;

/** The one-paragraph answer under the headline */
export const outfitSentence = (c: Copy, o: Outfit, fmt: (t: number) => string) => {
  const first = `${c.topBottom[o.top][o.bottom]}.`;
  if (!o.layers.length) return `${first} ${c.noLayers}`;
  const list = c.and(o.layers.map((l) => c.layer[l]));
  if (o.carry) {
    const [a, b] = [o.coldest, o.warmest].sort((x, y) => x.t - y.t);
    return `${first} ${c.carry(list, deg(a.value), fmt(a.t), deg(b.value), fmt(b.t))}`;
  }
  return `${first} ${c.onTop(list)}`;
};

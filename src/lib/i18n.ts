import { SourceId } from "../../shared/types";
import { Bottom, Extra, Layer, Outfit, Shoes, Top } from "./recommend";
import { Namer } from "./styles";
import { Lang, Unit } from "./plan";

// Hebrew copy avoids gendered imperatives ("כדאי לקחת", not "קח/קחי").

const he = {
  dir: "rtl" as const,
  tagline: "מה ללבוש, לפי התחזית והלו״ז שלך",
  tabs: { outfit: "מה ללבוש", plan: "הלו״ז", trip: "טיול", how: "איך זה עובד", settings: "הגדרות" },
  howLink: "איך זה מחושב?",
  feelsAir: (f: string, a: string) => `מרגיש ${f} · באוויר ${a}`,
  feelsShort: "מורגש",
  airShort: "באוויר",
  thresholdsTitle: "כמה שכבות",
  thresholdHead: ["השעה הכי קרה מרגישה", "מה עולה מעל"],
  rulesTitle: "רוח, גשם ושמש",
  editPlan: "עריכת הלו״ז",
  changeStyle: "שינוי",
  whyItem: (name: string) => `למה ${name}?`,
  whyWarm: (n: string, v: string, t: string) => `${n}: בשעה הכי חמה, ${t}, מרגיש ${v}.`,
  whyCold: (n: string, v: string, t: string) => `${n}: ב-${t} מרגיש כמו ${v}.`,
  whyRain: (n: string, p: number, mm: string, t: string) => `${n}: גשם עד ${p}%, בערך ${mm}, מ-${t}.`,
  whyWind: (n: string, w: string, t: string) => `${n}: משבים עד ${w} סביב ${t}.`,
  whyRainWind: (n: string, p: number, w: string, t: string) => `${n}: גשם עד ${p}% ומשבים עד ${w} סביב ${t}.`,
  whyDry: (n: string) => `${n}: לא צפוי גשם משמעותי, אז אפשר נעליים רגילות.`,
  whyUv: (n: string, uv: number) => `${n}: מדד UV מגיע ל-${uv}.`,
  whySun: (n: string) => `${n}: יהיה שמש בחלק מהיום.`,
  styleTitle: "סגנון לבוש",
  styleHint: "ההמלצה נשארת אותה המלצה. הסגנון קובע איך הבגדים נראים ואיך קוראים להם.",
  onboardTitle: "מאיפה יוצאים היום?",
  onboardBody: "כדי לקרוא את התחזית, Onion צריך מקום. אפשר לשתף מיקום או לחפש עיר.",
  dayTitle: "לאורך היום",
  startWith: (list: string) => `מתחילים עם ${list}`,
  startBare: "מתחילים בלי שכבות",
  putOn: (x: string) => `ללבוש ${x}`,
  takeOff: (x: string) => `להוריד ${x}`,
  keepOn: (list: string) => `ממשיכים עם ${list}`,
  stillBare: "עדיין בלי שכבות",
  wearing: (list: string) => `לובשים: ${list}`,
  umbrellaOut: "מטרייה ביד",
  settingsTitle: "הגדרות",
  unitsLabel: "מעלות",
  langLabel: "שפה",
  locationTitle: "מיקום",
  homeLabel: "מקום ברירת מחדל",
  homeHint: "מכאן מתחיל כל מקום חדש בלו״ז.",
  autoLocate: "להתחיל מהמיקום שלי בכל פתיחה",
  autoLocateHint: "המקום הראשון בלו״ז זז לאן שאתה נמצא. אירועים מהיומן לא זזים.",
  geo: { granted: "יש גישה למיקום.", denied: "הגישה למיקום חסומה בדפדפן. אפשר לחפש מקום ידנית.", prompt: "הדפדפן ישאל לפני שימוש במיקום.", unsupported: "הדפדפן הזה לא תומך במיקום." },
  calTitle: "Google Calendar",
  calConnected: "מחובר",
  calNotConnected: "לא מחובר",
  calConnect: "חיבור ליומן",
  calDisconnect: "ניתוק",
  calSync: "סנכרון מהיומן",
  calHow: "Onion קורא רק אירועים עם שעה ומיקום, ביום שבחרת, ובונה מהם את הלו״ז. Google מבקש אישור פעם אחת בכל ביקור.",
  calDisconnected: "היומן נותק. אירועים שכבר יובאו נשארים בלו״ז עד שתמחק אותם.",
  dataTitle: "הנתונים שלך",
  installTitle: "Onion במסך הבית",
  installBody: "נפתח כמו אפליקציה, בלחיצה אחת.",
  installCta: "הוספה למסך הבית",
  installLater: "לא עכשיו",
  close: "סגירה",
  installedTitle: "Onion מותקן במכשיר הזה",
  installedHint: "פותחים אותו מהאייקון במסך הבית.",
  installOnPhone: "בטלפון",
  desktopHint: "פותחים את onion.tomerchermesh.com בטלפון ולוחצים על ״הוספה למסך הבית״ במסך מה ללבוש. במחשב עם כרום אפשר להתקין מהאייקון בשורת הכתובת.",
  androidStep1: "פותחים את התפריט ⋮ של הדפדפן",
  androidStep2: "בוחרים ״הוספה למסך הבית״ או ״התקנת אפליקציה״",
  androidNote: "לא רואים את האפשרות? פותחים את האתר בכרום ומנסים שוב.",
  iosStep1: "לוחצים על כפתור השיתוף בסרגל של ספארי",
  iosStep2: "גוללים ובוחרים בהוספה למסך הבית",
  iosSafariNote: "לא רואים את האפשרות? פותחים את onion.tomerchermesh.com בספארי ומנסים שוב.",
  dataHint: "הלו״ז וההגדרות נשמרים רק בדפדפן הזה, חוץ ממה שתזכורת הבוקר צריכה.",
  clearData: "מחיקת הלו״ז וההגדרות",
  clearConfirm: "למחוק את הלו״ז וההגדרות מהדפדפן הזה? אי אפשר לבטל.",
  today: "היום",
  todayShort: "היום",
  tomorrow: "מחר",
  dayLabel: "איזה יום",
  feelLabel: "בדרך כלל",
  feelTitle: "רגישות לקור",
  feelHint: "Onion מזיז את הספים לפי מה שמתאים לך. משנים פעם אחת וזה נשמר.",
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
  layer: { overshirt: "שכבה דקה", sweater: "סווטשרט", windbreaker: "מעיל רוח", jacket: "ז'קט", raincoat: "מעיל גשם", coat: "מעיל" } satisfies Record<Layer, string>,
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
    gloves: "כפפות",
  } satisfies Record<Extra, string>,
  slot: { top: "למטה", layers: "שכבות", bottom: "מכנס", shoes: "נעליים", extras: "לא לשכוח" },
  none: "אין",
  coldest: "הכי קר",
  windLabel: "רוח",
  gustLabel: "רוח (משבים)",
  rainLabel: "גשם",
  calm: "רגוע",
  gusts: (w: string) => `משבים עד ${w}`,
  rainAmount: (p: number, mm: string) => `${p}% · ${mm}`,
  rainWindNote: (t: string) => `גשם ורוח סביב ${t}: מעיל גשם עם כובע עדיף על מטרייה.`,
  rainNote: (t: string, p: number, mm: string) => `גשם סביב ${t}, עד ${p}% ובערך ${mm}.`,
  windNote: (t: string, w: string) => `רוח חזקה סביב ${t}, משבים עד ${w}. שכבה חיצונית שעוצרת רוח.`,
  snowNote: "צפוי שלג: מגפיים, כפפות וכובע.",
  climateNote: (b: string, d: string, colder: boolean) =>
    `מכויל למקום: בשבוע האחרון היה כאן בממוצע ${b}, אז ${colder ? "קר כאן פחות מורגש" : "קר כאן מורגש יותר"} והסף זז ב-${d}.`,
  localClimate: "התאמה למזג האוויר המקומי",
  localClimateHint: "מי שרגיל לקור מרגיש 12° כנעים, ומי שרגיל לחום מרגיש אותם כקרים. Onion משווה לשבוע האחרון באותו מקום.",
  warmest: "הכי חם",
  rain: "גשם",
  at: (time: string, place: string) => `ב-${time}, ${place}`,
  feelsSpan: (range: string) => `מורגש ${range}`,
  feelsFlat: (v: string) => `מורגש בערך ${v}`,
  tempWhen: (cold: string, warm: string) => `הכי קר ב-${cold} · הכי חם ב-${warm}`,
  allDay: "כל היום",
  rainHeavy: "גשם חזק",
  rainLikely: "צפוי גשם",
  rainMaybe: "אולי גשם",
  dryDay: "יום יבש",
  rainWhen: (t: string, mm: string, p: number) => `מ-${t} · ${mm} · ${p}%`,
  windStrong: "משבים חזקים",
  windBreezy: "קצת רוח",
  windLight: "רוח קלה",
  windWhen: (w: string, t: string) => `עד ${w} · ב-${t}`,
  feelsRange: (a: string, b: string) => `מרגיש ${a} עד ${b}`,
  rainUpTo: (p: number) => `גשם עד ${p}%`,
  noRain: "בלי גשם",
  sourcesLine: (n: number, spread: string) => (spread === "0°" ? `${n} מקורות, והם מסכימים` : `${n} מקורות, הפרש של עד ${spread}`),
  disagree: "המקורות לא מסכימים בכמה מעלות, אז ההמלצה הולכת לפי האמצע.",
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
  notifWear: (items: string) => `היום: ${items}`,
  notifBare: (top: string) => `היום: ${top}, בלי שכבות`,
  notifSwing: (a: string, ta: string, b: string, tb: string) => `${a} ב-${ta}, ${b} ב-${tb}`,
  notifFeels: (range: string) => `מרגיש ${range}`,
  notifRain: (t: string, p: number) => `גשם מ-${t} (${p}%)`,
  notifWind: (w: string, t: string) => `משבים עד ${w} ב-${t}`,
  notifHood: "מעיל עם כובע, לא מטרייה",
  notifSun: "קרם הגנה וכובע",
  notifSnow: "שלג בדרך",
  notifDry: "בלי גשם",
  tripTitle: "טיול",
  tripIntro: "לאן נוסעים ומתי? Onion בודק את התחזית שם ומכין רשימת אריזה.",
  tripWhere: "לאן",
  tripWhen: "מתי",
  tripWhenHint: "בוחרים יום ראשון ויום אחרון, עד שבוע קדימה.",
  tripDays: (n: number, place: string) => (n === 1 ? `יום אחד ב${place}` : `${n} ימים ב${place}`),
  tripPack: "מה לארוז",
  tripPackHint: "לפי יום בחוץ בין 09:00 ל-21:00. מסמנים מה כבר בתיק.",
  tripCopy: "העתקת הרשימה",
  tripCopied: "הועתק",
  tripUncheck: "לנקות סימונים",
  tripError: "לא הצלחנו להביא תחזית למקום הזה. אפשר לנסות שוב.",
  tripTooFar: "לחלק מהימים עוד אין תחזית מספיק מפורטת, אז הם לא נכנסו לרשימה.",
  packClothes: "בגדים ונעליים",
  packBasics: "בסיס",
  packSocks: "זוגות גרביים",
  packUnderwear: "תחתונים",
  reminderTitle: "תזכורת בוקר",
  reminderHint: "כל בוקר הודעה עם מה ללבוש, לפי הלו״ז של אותו יום ואיך מגיעים.",
  reminderOn: "לשלוח תזכורת",
  reminderDays: "באילו ימים",
  reminderAt: "שעה",
  reminderWeekend: "שעה אחרת בסופ״ש",
  reminderWeekendHint: (days: string) => `ב${days}`,
  reminderTest: "לשלוח עכשיו לבדיקה",
  reminderSent: "נשלחה. היא אמורה להופיע בעוד כמה שניות.",
  reminderFailed: "לא הצלחנו לשלוח. אפשר לנסות שוב.",
  reminderDenied: "ההתראות חסומות. אפשר לאשר אותן בהגדרות הטלפון או הדפדפן, ואז לנסות שוב.",
  reminderInstall: "באייפון התזכורת עובדת רק מהאפליקציה שעל מסך הבית. מוסיפים אותה פעם אחת, פותחים משם ומדליקים כאן.",
  reminderHowInstall: "איך מוסיפים למסך הבית",
  reminderUnsupported: "הדפדפן הזה לא תומך בהתראות.",
  reminderUnavailable: "התזכורות עוד לא זמינות.",
  reminderPrivacy: "כדי לשלוח בבוקר, השרת שומר את הלו״ז בלי שמות המקומות: מיקומים מעוגלים לכקילומטר, שעות ואיך מגיעים. כיבוי התזכורת מוחק אותו.",
  reminderNoPlan: "אין לו״ז להיום. אפשר להוסיף מקום באפליקציה.",
  scopeLabel: "על מה השינויים חלים",
  scopeWeek: (wd: string) => `כל ${wd}`,
  scopeDate: (d: string) => `רק ב-${d}`,
  routineHint: (wd: string) => `השגרה של ${wd}: מה שמשנים כאן חל על כל ${wd}. ייבוא מהיומן משנה רק את התאריך עצמו.`,
  oneOffHint: "שינוי חד־פעמי לתאריך הזה. השגרה נשארת כמו שהיא.",
  hasOneOff: (d: string) => `ל-${d} יש שינוי חד־פעמי.`,
  backToRoutine: "חזרה לשגרה",
  copyTo: "העתקה לימים נוספים",
  copyPick: (wd: string) => `לאילו ימים להעתיק את השגרה של ${wd}?`,
  copyApply: "העתקה",
  copied: (n: number) => (n === 1 ? "השגרה הועתקה ליום אחד." : `השגרה הועתקה ל-${n} ימים.`),
  modeNames: { walk: "ברגל", transit: "בתחבורה ציבורית", bike: "באופניים", car: "ברכב" },
  legArrive: (name: string, mode: string) => `${name} · הגעה ${mode}`,
  legLeave: (name: string, mode: string) => `${name} · יציאה ${mode}`,
  outdoor: "בחוץ",
  indoor: "בפנים",
  whereKind: "איפה נמצאים",
  getThere: "איך מגיעים",
  usualMode: (m: string) => `כרגיל (${m})`,
  indoorNote: "בפנים מזג האוויר לא נספר, רק הדרך.",
  modeTitle: "איך מגיעים בדרך כלל",
  modeHint: "קובע כמה מזג האוויר מגיע אליך בדרך למקומות סגורים. ברכב זה רק המעבר מהחניה לדלת, באופניים הרוח של הרכיבה מקררת ובגשם צריך מעיל ולא מטרייה. אפשר לשנות לכל מקום בלו״ז.",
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
    "הכול מחושב לפי הטמפרטורה המורגשת, שכבר כוללת רוח ולחות. הסף מתכייל לפי מה שהיה באותו מקום בשבוע האחרון, ואם תמיד קר לך או חם לך, אפשר לכוון גם את הדיאל.",
    "רוח וגשם מקבלים כללים משלהם: משבים מעל 40 קמ״ש מוסיפים שכבה שעוצרת רוח ומבטלים את המטרייה. גשם מעל 50% או מעל מ״מ אחד מחליף לנעליים סגורות, וגשם עם רוח או גשם חזק מוסיף מעיל גשם עם כובע.",
  ],
  sourcesTitle: "מקורות התחזית",
  sourceOn: "פעיל",
  sourceOff: "לא מחובר באתר הזה",
  sourceUserOff: "כבוי אצלך",
  sourcesHint: "כל מקור דלוק נכנס לחישוב. אפשר לכבות מקור שלא סומכים עליו, לפחות אחד נשאר דלוק.",
  sourceUsOnly: "רק למקומות בארה״ב, נדלק שם לבד",
  sourceLastOne: "חייב להישאר מקור אחד לפחות",
  disclaimerTitle: "חשוב לדעת",
  disclaimers: [
    "התחזיות מגיעות מספקים חיצוניים ויכולות לטעות. ההמלצות של Onion הן כיוון כללי ולא ייעוץ. לפני יציאה במזג אוויר קיצוני כדאי לבדוק את ההנחיות הרשמיות.",
    "הלו״ז נשמר רק בדפדפן הזה, אלא אם מדליקים תזכורת בוקר. כדי להביא תחזית, המיקומים נשלחים לשרת שלנו מעוגלים לבערך קילומטר, ומשם לספקי התחזית. חיפוש מקומות עובר דרך OpenStreetMap. משוב שנשלח נשמר אצלנו עם הדירוג והטקסט בלבד.",
    "ביבוא מהיומן, האירועים נקראים בדפדפן בלבד. רק המיקום של כל אירוע נשלח לחיפוש, והיומן לא נשמר אצלנו.",
    "Onion לא קשור לאף אחד מספקי התחזית או ל-Google. Google ו-Google Calendar הם סימנים מסחריים של Google LLC.",
  ],
  credits: "נתוני מזג האוויר מגיעים מ-Open-Meteo ומ-MET Norway ברישיון CC BY 4.0, משירות מזג האוויר האמריקאי למקומות בארה״ב, ומ-WeatherAPI.com ו-Pirate Weather. המקומות מ-OpenStreetMap, © התורמים שלו.",
  madeBy: "נבנה על ידי",
  author: "תומר חרמש",
  coffeeText: "Onion חינמי ובלי פרסומות. אם הוא חסך לך רטיבות, קפה עוזר להמשיך לפתח אותו.",
  coffeeButton: "לקנות לי קפה",
  fbTitle: { outfit: "איך Onion היה היום?", how: "חסר משהו? משהו לא עובד?" },
  fbHint: { outfit: "דירוג קצר עוזר לכוון את ההמלצות.", how: "בקשות לפיצ'רים ותיקונים מגיעות ישר אליי." },
  fbRate: "דירוג",
  fbStars: (n: number) => `${n} מתוך 5`,
  fbPlaceholder: "מה היה טוב, מה לשפר, מה חסר",
  fbSend: "שליחה",
  fbSending: "שולחים…",
  fbThanks: "תודה! קיבלתי.",
  fbError: "לא נשלח. אפשר לנסות שוב.",
  fbTooMany: "נשלחו היום הרבה משובים מהמכשיר הזה. אפשר לנסות שוב מחר.",
  fbPrivacy: "המשוב נשמר בלי שם ובלי פרטי קשר, אז לא לכתוב כאן פרטים אישיים.",
  portfolio: "פורטפוליו",
  github: "קוד ב-GitHub",
  privacy: "פרטיות",
};

type Copy = Omit<typeof he, "dir"> & { dir: "rtl" | "ltr" };

const en: Copy = {
  dir: "ltr",
  tagline: "What to wear, from the forecast and your plan",
  tabs: { outfit: "Outfit", plan: "Plan", trip: "Trip", how: "How it works", settings: "Settings" },
  howLink: "How is this worked out?",
  feelsAir: (f, a) => `Feels ${f} · air ${a}`,
  feelsShort: "Feels",
  airShort: "Air",
  thresholdsTitle: "How many layers",
  thresholdHead: ["Coldest hour feels", "On top"],
  rulesTitle: "Wind, rain and sun",
  editPlan: "Edit plan",
  changeStyle: "Change",
  whyItem: (name) => `Why ${name}?`,
  whyWarm: (n, v, t) => `${n}: the warmest it feels is ${v}, at ${t}.`,
  whyCold: (n, v, t) => `${n}: it feels like ${v} at ${t}.`,
  whyRain: (n, p, mm, t) => `${n}: rain up to ${p}%, about ${mm}, from ${t}.`,
  whyWind: (n, w, t) => `${n}: gusts up to ${w} around ${t}.`,
  whyRainWind: (n, p, w, t) => `${n}: rain up to ${p}% and gusts up to ${w} around ${t}.`,
  whyDry: (n) => `${n}: no real rain expected, so everyday shoes are fine.`,
  whyUv: (n, uv) => `${n}: the UV index reaches ${uv}.`,
  whySun: (n) => `${n}: there's sun for part of the day.`,
  styleTitle: "Clothing style",
  styleHint: "The advice stays the same. The style decides what the clothes look like and what they're called.",
  onboardTitle: "Where are you starting today?",
  onboardBody: "Onion needs a place to read the forecast. Share your location or search for a city.",
  dayTitle: "Through the day",
  startWith: (list) => `Start with ${list}`,
  startBare: "Start with no layers",
  putOn: (x) => `Put on ${x}`,
  takeOff: (x) => `Take off ${x}`,
  keepOn: (list) => `Keep ${list} on`,
  stillBare: "Still no layers needed",
  wearing: (list) => `Wearing: ${list}`,
  umbrellaOut: "Umbrella out",
  settingsTitle: "Settings",
  unitsLabel: "Degrees",
  langLabel: "Language",
  locationTitle: "Location",
  homeLabel: "Default place",
  homeHint: "Every new stop on your plan starts here.",
  autoLocate: "Start from my location each time",
  autoLocateHint: "Your first stop moves to wherever you are. Calendar events stay put.",
  geo: { granted: "Location access is on.", denied: "Location is blocked in your browser. You can search for a place instead.", prompt: "Your browser will ask before using your location.", unsupported: "This browser doesn't support location." },
  calTitle: "Google Calendar",
  calConnected: "Connected",
  calNotConnected: "Not connected",
  calConnect: "Connect calendar",
  calDisconnect: "Disconnect",
  calSync: "Sync from calendar",
  calHow: "Onion reads only timed events with a location on the day you pick, and builds your plan from them. Google asks once per visit.",
  calDisconnected: "Calendar disconnected. Events already imported stay on your plan until you remove them.",
  dataTitle: "Your data",
  installTitle: "Onion on your home screen",
  installBody: "Opens like an app, one tap away.",
  installCta: "Add to home screen",
  installLater: "Not now",
  close: "Close",
  installedTitle: "Onion is installed on this device",
  installedHint: "Open it from the icon on your home screen.",
  installOnPhone: "On your phone",
  desktopHint: "Open onion.tomerchermesh.com on your phone and tap Add to home screen on the Outfit screen. In Chrome on a computer, use the install icon in the address bar.",
  androidStep1: "Open the browser menu ⋮",
  androidStep2: "Choose Add to Home screen or Install app",
  androidNote: "Don't see it? Open the site in Chrome and try again.",
  iosStep1: "Tap the Share button in Safari's toolbar",
  iosStep2: "Scroll down and choose Add to Home Screen",
  iosSafariNote: "Don't see it? Open onion.tomerchermesh.com in Safari and try again.",
  dataHint: "Your plan and settings are saved in this browser only, apart from what the morning reminder needs.",
  clearData: "Clear plan and settings",
  clearConfirm: "Delete your plan and settings from this browser? This can't be undone.",
  today: "Today",
  todayShort: "Today",
  tomorrow: "Tomorrow",
  dayLabel: "Which day",
  feelLabel: "I usually feel",
  feelTitle: "How you handle the cold",
  feelHint: "Onion shifts its thresholds to suit you. Set it once and it's saved.",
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
  layer: { overshirt: "a light layer", sweater: "a sweatshirt", windbreaker: "a windbreaker", jacket: "a jacket", raincoat: "a raincoat", coat: "a coat" },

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
    gloves: "gloves",
  },
  slot: { top: "Underneath", layers: "Layers", bottom: "Bottoms", shoes: "Shoes", extras: "Don't forget" },
  none: "None",
  coldest: "Coldest",
  windLabel: "Wind",
  gustLabel: "Wind (gusts)",
  rainLabel: "Rain",
  calm: "Calm",
  gusts: (w) => `Gusts up to ${w}`,
  rainAmount: (p, mm) => `${p}% · ${mm}`,
  rainWindNote: (t) => `Rain and wind around ${t}: a hooded raincoat beats an umbrella.`,
  rainNote: (t, p, mm) => `Rain around ${t}, up to ${p}% and about ${mm}.`,
  windNote: (t, w) => `Strong wind around ${t}, gusts up to ${w}. Wear something windproof on the outside.`,
  snowNote: "Snow expected: boots, gloves and a hat.",
  climateNote: (b, d, colder) =>
    `Tuned to the place: last week here averaged ${b}, so ${colder ? "cold bites less" : "cold bites more"} and thresholds shift by ${d}.`,
  localClimate: "Adjust to local weather",
  localClimateHint: "If you're used to cold, 12° feels mild; if you're used to heat, it feels cold. Onion compares with the past week at the same place.",
  warmest: "Warmest",
  rain: "Rain",
  at: (time, place) => `at ${time}, ${place}`,
  feelsSpan: (range) => `Feels ${range}`,
  feelsFlat: (v) => `Feels about ${v}`,
  tempWhen: (cold, warm) => `coldest at ${cold} · warmest at ${warm}`,
  allDay: "all day",
  rainHeavy: "Heavy rain",
  rainLikely: "Rain likely",
  rainMaybe: "Rain possible",
  dryDay: "Dry day",
  rainWhen: (t, mm, p) => `from ${t} · ${mm} · ${p}%`,
  windStrong: "Strong gusts",
  windBreezy: "Breezy",
  windLight: "Light wind",
  windWhen: (w, t) => `up to ${w} · around ${t}`,
  feelsRange: (a, b) => `Feels ${a} to ${b}`,
  rainUpTo: (p) => `Rain up to ${p}%`,
  noRain: "No rain",
  sourcesLine: (n, spread) => (spread === "0°" ? `${n} sources, and they agree` : `${n} sources, up to ${spread} apart`),
  disagree: "The sources are a few degrees apart, so this follows the middle.",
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
  notifWear: (items) => `Today: ${items}`,
  notifBare: (top) => `Today: ${top}, no layers`,
  notifSwing: (a, ta, b, tb) => `${a} at ${ta}, ${b} at ${tb}`,
  notifFeels: (range) => `Feels ${range}`,
  notifRain: (t, p) => `Rain from ${t} (${p}%)`,
  notifWind: (w, t) => `Gusts to ${w} at ${t}`,
  notifHood: "Hood up, leave the umbrella",
  notifSun: "Sunscreen and a cap",
  notifSnow: "Snow on the way",
  notifDry: "No rain",
  tripTitle: "Trip",
  tripIntro: "Where are you going, and when? Onion checks the forecast there and makes a packing list.",
  tripWhere: "Where",
  tripWhen: "When",
  tripWhenHint: "Pick the first and last day, up to a week ahead.",
  tripDays: (n, place) => (n === 1 ? `One day in ${place}` : `${n} days in ${place}`),
  tripPack: "What to pack",
  tripPackHint: "For days out from 09:00 to 21:00. Tick off what's already in the bag.",
  tripCopy: "Copy the list",
  tripCopied: "Copied",
  tripUncheck: "Clear ticks",
  tripError: "Couldn't get a forecast for that place. Try again.",
  tripTooFar: "Some days don't have a detailed enough forecast yet, so they're left out.",
  packClothes: "Clothes and shoes",
  packBasics: "Basics",
  packSocks: "Pairs of socks",
  packUnderwear: "Underwear",
  reminderTitle: "Morning reminder",
  reminderHint: "A notification each morning with what to wear, from that day's plan and how you get around.",
  reminderOn: "Send a reminder",
  reminderDays: "Which days",
  reminderAt: "Time",
  reminderWeekend: "A different time at the weekend",
  reminderWeekendHint: (days) => `On ${days}`,
  reminderTest: "Send one now to try it",
  reminderSent: "Sent. It should show up in a few seconds.",
  reminderFailed: "Couldn't send it. Try again.",
  reminderDenied: "Notifications are blocked. Allow them in your phone or browser settings, then try again.",
  reminderInstall: "On iPhone the reminder only works from the app on your Home Screen. Add it once, open it from there and turn this on.",
  reminderHowInstall: "How to add it to the Home Screen",
  reminderUnsupported: "This browser doesn't support notifications.",
  reminderUnavailable: "Reminders aren't available yet.",
  reminderPrivacy: "To send it in the morning, the server keeps your plan without place names: locations rounded to about 1 km, times and how you travel. Turning the reminder off deletes it.",
  reminderNoPlan: "No plan for today. Add a place in the app.",
  scopeLabel: "What your changes apply to",
  scopeWeek: (wd) => `Every ${wd}`,
  scopeDate: (d) => `Just ${d}`,
  routineHint: (wd) => `Your ${wd} routine: changes here apply to every ${wd}. Calendar imports change just that date.`,
  oneOffHint: "A one-off for this date. Your routine stays as it is.",
  hasOneOff: (d) => `${d} has a one-off change.`,
  backToRoutine: "Back to routine",
  copyTo: "Copy to other days",
  copyPick: (wd) => `Which days should get your ${wd} routine?`,
  copyApply: "Copy",
  copied: (n) => (n === 1 ? "Copied to 1 day." : `Copied to ${n} days.`),
  modeNames: { walk: "on foot", transit: "by bus or train", bike: "by bike", car: "by car" },
  legArrive: (name, mode) => `Getting to ${name} · ${mode}`,
  legLeave: (name, mode) => `Leaving ${name} · ${mode}`,
  outdoor: "Outdoors",
  indoor: "Indoors",
  whereKind: "Where you'll be",
  getThere: "Getting there",
  usualMode: (m) => `Usual (${m})`,
  indoorNote: "Indoors the weather doesn't count, only the way there.",
  modeTitle: "How you usually get around",
  modeHint: "Decides how much weather reaches you on the way to indoor places. By car it's just the walk from parking to the door; on a bike the ride's own wind cools you and rain means a raincoat, not an umbrella. You can change it for any stop in the plan.",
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
    "Everything runs on feels-like temperature, which already folds in wind and humidity. Thresholds adjust to what the past week was like at the same place, and the dial covers whether you run cold or warm.",
    "Wind and rain get rules of their own: gusts over 40 km/h add a windproof outer layer and rule out the umbrella. Rain over 50% or over 1 mm switches to closed shoes, and rain with wind, or heavy rain, adds a hooded raincoat.",
  ],
  sourcesTitle: "Forecast sources",
  sourceOn: "On",
  sourceOff: "Not connected on this site",
  sourceUserOff: "Off for you",
  sourcesHint: "Every source that's on goes into the average. Turn off one you don't trust; at least one stays on.",
  sourceUsOnly: "US places only, switches on there by itself",
  sourceLastOne: "Keep at least one source on",
  disclaimerTitle: "Good to know",
  disclaimers: [
    "Forecasts come from third-party providers and can be wrong. Onion's suggestions are a rough guide, not advice. In extreme weather, check official guidance before you go out.",
    "Your plan is saved in this browser only, unless you turn on the morning reminder. To fetch forecasts, your places are sent to our server rounded to about 1 km, and from there to the weather providers. Place search goes through OpenStreetMap. Feedback you send is stored with just the rating and text.",
    "Calendar import reads your events in the browser. Only each event's location is sent for lookup, and your calendar is not stored.",
    "Onion is not affiliated with any of its forecast providers or with Google. Google and Google Calendar are trademarks of Google LLC.",
  ],
  credits: "Weather data: Open-Meteo.com and MET Norway (CC BY 4.0), the US National Weather Service for US places, WeatherAPI.com and Pirate Weather. Places: © OpenStreetMap contributors.",
  madeBy: "Built by",
  author: "Tomer Chermesh",
  coffeeText: "Onion is free and has no ads. If it saved you from a soaking, a coffee helps keep it going.",
  coffeeButton: "Buy me a coffee",
  fbTitle: { outfit: "How did Onion do today?", how: "Missing something? Something broken?" },
  fbHint: { outfit: "A quick rating helps tune the advice.", how: "Feature requests and bug reports come straight to me." },
  fbRate: "Rating",
  fbStars: (n) => `${n} out of 5`,
  fbPlaceholder: "What worked, what to fix, what's missing",
  fbSend: "Send",
  fbSending: "Sending…",
  fbThanks: "Thanks! Got it.",
  fbError: "Didn't send. Try again.",
  fbTooMany: "Lots of feedback from this device today. Try again tomorrow.",
  fbPrivacy: "Feedback is stored without your name or contact details, so leave personal details out.",
  portfolio: "Portfolio",
  github: "Code on GitHub",
  privacy: "Privacy",
};

export const COPY: Record<Lang, Copy> = { he, en };
export type { Copy };

export const SOURCE_NAMES: Record<SourceId, string> = {
  "open-meteo": "Open-Meteo",
  "met-norway": "MET Norway",
  weatherapi: "WeatherAPI",
  pirate: "Pirate Weather",
  nws: "US National Weather Service",
};

export const SOURCE_LINKS: Record<SourceId, string> = {
  "open-meteo": "https://open-meteo.com/",
  "met-norway": "https://api.met.no/",
  weatherapi: "https://www.weatherapi.com/",
  pirate: "https://pirateweather.net/",
  nws: "https://www.weather.gov/",
};

/** Temperatures are kept in °C everywhere and converted only for display */
export const deg = (n: number, unit: Unit = "c") => `${Math.round(unit === "f" ? (n * 9) / 5 + 32 : n)}°`;

/** A temperature difference, e.g. the ±3° dial offset or the spread between sources */
export const degDiff = (n: number, unit: Unit = "c") => `${Math.round(unit === "f" ? (n * 9) / 5 : n)}°`;

/** Wind in km/h, or mph with °F */
// Wrapped in a left-to-right isolate so "29 mph" doesn't flip inside Hebrew text
export const windFmt = (kmh: number, unit: Unit = "c") =>
  `\u2066${unit === "f" ? `${Math.round(kmh / 1.609)} mph` : `${Math.round(kmh)} km/h`}\u2069`;

/** Rain in mm, or inches with °F */
export const rainFmt = (mm: number, unit: Unit = "c") =>
  `\u2066${unit === "f" ? `${(mm / 25.4).toFixed(mm < 2.5 ? 2 : 1)} in` : `${mm < 1 ? mm.toFixed(1) : Math.round(mm)} mm`}\u2069`;

/** The weather sentence that follows the outfit: rain, wind, snow */
export const weatherNote = (c: Copy, o: Outfit, fmt: (t: number) => string, unit: Unit = "c") => {
  const notes: string[] = [];
  if (o.snow) notes.push(c.snowNote);
  if (o.rain && (o.rain.chance >= 40 || o.rain.total >= 1)) {
    if (o.windy && o.layers.includes("raincoat")) notes.push(c.rainWindNote(fmt(o.rain.from)));
    else notes.push(c.rainNote(fmt(o.rain.from), Math.round(o.rain.chance), rainFmt(o.rain.total, unit)));
  }
  if (o.windy && !(o.rain && o.layers.includes("raincoat"))) notes.push(c.windNote(fmt(o.windiest.t), windFmt(o.windiest.value, unit)));
  return notes.join(" ");
};

/**
 * The morning notification: the title says what to put on, the body when it matters and why.
 * Short enough to read on a lock screen without opening it.
 */
export const notificationCopy = (c: Copy, o: Outfit, fmt: (t: number) => string, unit: Unit, n: Namer) => {
  const lower = (s: string) => (c.dir === "ltr" ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const hood = o.windy && o.layers.includes("raincoat");
  const items = o.layers.map((l) => lower(n.item(l)));
  if (o.extras.includes("umbrella")) items.push(lower(c.extra.umbrella));
  const wear = items.length
    ? c.notifWear(c.and(items))
    : c.notifBare(lower(n.item(o.top)));
  const rainy = o.rain && (o.rain.chance >= 40 || o.rain.total >= 1);
  const icon = o.snow ? "❄️" : rainy ? "☔" : o.windy ? "💨" : o.count >= 3 ? "🧥" : o.uvMax >= 6 ? "☀️" : "🧅";

  const parts: string[] = [];
  if (o.carry) {
    const [a, b] = [o.coldest, o.warmest].sort((x, y) => x.t - y.t);
    parts.push(c.notifSwing(deg(a.value, unit), fmt(a.t), deg(b.value, unit), fmt(b.t)));
  } else {
    const lo = deg(o.coldest.value, unit);
    const hi = deg(o.warmest.value, unit);
    parts.push(c.notifFeels(lo === hi ? lo : `\u2066${lo}–${hi}\u2069`));
  }
  if (o.snow) parts.push(c.notifSnow);
  else if (rainy) parts.push(c.notifRain(fmt(o.rain!.from), Math.round(o.rain!.chance)));
  else if (o.windy) parts.push(c.notifWind(windFmt(o.windiest.value, unit), fmt(o.windiest.t)));
  else parts.push(c.notifDry);
  if (hood) parts.push(c.notifHood);
  else if (o.uvMax >= 6) parts.push(c.notifSun);

  return { title: `${icon} ${wear}`, body: parts.join(" · ") };
};

/** The one-paragraph answer under the headline */
export const outfitSentence = (c: Copy, o: Outfit, fmt: (t: number) => string, unit: Unit, n: Namer) => {
  const first = `${c.and([n.item(o.top), n.inline(o.bottom)])}.`;
  if (!o.layers.length) return `${first} ${c.noLayers}`;
  const list = c.and(o.layers.map((l) => n.inline(l)));
  if (o.carry) {
    const [a, b] = [o.coldest, o.warmest].sort((x, y) => x.t - y.t);
    return `${first} ${c.carry(list, deg(a.value, unit), fmt(a.t), deg(b.value, unit), fmt(b.t))}`;
  }
  return `${first} ${c.onTop(list)}`;
};

/** The onion's one-line reason for an item on the board */
export const reasonFor = (kind: string, label: string, o: Outfit, c: Copy, unit: Unit, fmt: (t: number) => string): string => {
  const warm = () => c.whyWarm(label, deg(o.warmest.value, unit), fmt(o.warmest.t));
  const cold = () => c.whyCold(label, deg(o.coldest.value, unit), fmt(o.coldest.t));
  const rain = () => (o.rain ? c.whyRain(label, Math.round(o.rain.chance), rainFmt(o.rain.total, unit), fmt(o.rain.from)) : cold());
  const wind = () => c.whyWind(label, windFmt(o.windiest.value, unit), fmt(o.windiest.t));
  switch (kind) {
    case "tank":
    case "tee":
    case "long":
    case "shorts":
    case "flipflops":
      return warm();
    case "raincoat":
      return o.rain && o.windy
        ? c.whyRainWind(label, Math.round(o.rain.chance), windFmt(o.windiest.value, unit), fmt(o.rain.from))
        : rain();
    case "windbreaker":
      return wind();
    case "boots":
    case "bootsWet":
      return o.wetShoes ? rain() : cold();
    case "sneakers":
      return c.whyDry(label);
    case "umbrella":
      return rain();
    case "sunglasses":
      return c.whySun(label);
    case "cap":
    case "sunscreen":
      return c.whyUv(label, Math.round(o.uvMax));
    default:
      return cold();
  }
};

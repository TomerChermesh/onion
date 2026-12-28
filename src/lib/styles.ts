import { Bottom, Layer, Shoes, Top } from "./recommend";
import { Lang } from "./plan";

/**
 * Clothing styles. The rules decide how many layers and how warm; the style decides what those
 * items look like and what they're called. "sweater" is a hoodie in Casual and a V-neck in Smart.
 */
export type Style = "casual" | "sporty" | "smart" | "vintage" | "outdoor";
export const STYLES: Style[] = ["casual", "sporty", "smart", "vintage", "outdoor"];

export type ItemKind = Top | Layer | Bottom | Shoes | "bootsWet";

type Names = Record<ItemKind, string>;

const EN: Record<Style, Names> = {
  casual: {
    tank: "Tank top", tee: "T-shirt", long: "Long-sleeve shirt",
    overshirt: "Plaid shirt", sweater: "Hoodie", windbreaker: "Windbreaker", jacket: "Denim jacket", raincoat: "Raincoat", coat: "Winter coat",
    shorts: "Shorts", pants: "Jeans",
    sneakers: "Sneakers", flipflops: "Flip-flops", boots: "Boots", bootsWet: "Rain boots",
  },
  sporty: {
    tank: "Gym tank", tee: "Sports tee", long: "Long-sleeve sports top",
    overshirt: "Light zip-up", sweater: "Track jacket", windbreaker: "Running jacket", jacket: "Sports jacket", raincoat: "Rain jacket", coat: "Puffer jacket",
    shorts: "Running shorts", pants: "Sweatpants",
    sneakers: "Running shoes", flipflops: "Slides", boots: "Trail shoes", bootsWet: "Waterproof sneakers",
  },
  smart: {
    tank: "Tank top", tee: "Polo shirt", long: "Button-down shirt",
    overshirt: "Cardigan", sweater: "Sweater", windbreaker: "Light jacket", jacket: "Blazer", raincoat: "Trench coat", coat: "Wool coat",
    shorts: "Khaki shorts", pants: "Khakis",
    sneakers: "Loafers", flipflops: "Sandals", boots: "Ankle boots", bootsWet: "Leather boots",
  },
  vintage: {
    tank: "Tank top", tee: "Striped tee", long: "Striped shirt",
    overshirt: "Short-sleeve shirt", sweater: "Knit sweater", windbreaker: "Bomber jacket", jacket: "Corduroy jacket", raincoat: "Raincoat", coat: "Wool coat",
    shorts: "High-waist shorts", pants: "Corduroys",
    sneakers: "High-tops", flipflops: "Sandals", boots: "Suede boots", bootsWet: "Rain boots",
  },
  outdoor: {
    tank: "Tank top", tee: "Quick-dry tee", long: "Thermal shirt",
    overshirt: "Light fleece", sweater: "Fleece", windbreaker: "Wind jacket", jacket: "Outdoor jacket", raincoat: "Rain jacket", coat: "Down jacket",
    shorts: "Hiking shorts", pants: "Hiking pants",
    sneakers: "Trail shoes", flipflops: "Sport sandals", boots: "Hiking boots", bootsWet: "Waterproof boots",
  },
};

const HE: Record<Style, Names> = {
  casual: {
    tank: "גופייה", tee: "טי־שירט", long: "חולצה ארוכה",
    overshirt: "חולצה משובצת", sweater: "קפוצ'ון", windbreaker: "מעיל רוח", jacket: "ג'קט ג'ינס", raincoat: "מעיל גשם", coat: "מעיל חורף",
    shorts: "מכנס קצר", pants: "ג'ינס",
    sneakers: "סניקרס", flipflops: "כפכפים", boots: "מגפיים", bootsWet: "מגפי גשם",
  },
  sporty: {
    tank: "גופיית ספורט", tee: "חולצת ספורט", long: "חולצת ספורט ארוכה",
    overshirt: "עליונית קלה", sweater: "עליונית ספורט", windbreaker: "מעיל ריצה", jacket: "ג'קט ספורט", raincoat: "מעיל גשם קל", coat: "מעיל פוך",
    shorts: "מכנס ריצה קצר", pants: "מכנס טרנינג",
    sneakers: "נעלי ריצה", flipflops: "כפכפי ספורט", boots: "נעלי שטח", bootsWet: "נעלי ספורט עמידות למים",
  },
  smart: {
    tank: "גופייה", tee: "חולצת פולו", long: "חולצה מכופתרת",
    overshirt: "קרדיגן", sweater: "סוודר", windbreaker: "ג'קט קל", jacket: "בלייזר", raincoat: "מעיל גשם ארוך", coat: "מעיל צמר",
    shorts: "ברמודה", pants: "מכנס בד",
    sneakers: "מוקסינים", flipflops: "סנדלים", boots: "מגפונים", bootsWet: "נעלי עור",
  },
  vintage: {
    tank: "גופייה", tee: "חולצת פסים", long: "חולצת פסים ארוכה",
    overshirt: "חולצה מכופתרת קצרה", sweater: "סוודר סרוג", windbreaker: "ג'קט בומבר", jacket: "ג'קט קורדרוי", raincoat: "מעיל גשם", coat: "מעיל צמר",
    shorts: "מכנס קצר גבוה", pants: "מכנס קורדרוי",
    sneakers: "סניקרס גבוהות", flipflops: "סנדלים", boots: "מגפוני זמש", bootsWet: "מגפי גשם",
  },
  outdoor: {
    tank: "גופייה", tee: "חולצה מנדפת", long: "חולצה תרמית",
    overshirt: "פליז דק", sweater: "פליז", windbreaker: "מעיל רוח", jacket: "ג'קט שטח", raincoat: "מעיל גשם", coat: "מעיל פוך",
    shorts: "מכנס טיולים קצר", pants: "מכנס טיולים",
    sneakers: "נעלי שטח", flipflops: "סנדלי שטח", boots: "נעלי הליכה", bootsWet: "נעלי הליכה עמידות למים",
  },
};

export const STYLE_COPY: Record<Lang, Record<Style, { name: string; blurb: string }>> = {
  en: {
    casual: { name: "Casual", blurb: "Jeans, T-shirts and hoodies" },
    sporty: { name: "Sporty", blurb: "Sweatpants, sports tops and running shoes" },
    smart: { name: "Smart", blurb: "Shirts, sweaters and blazers" },
    vintage: { name: "Retro", blurb: "Stripes, corduroy and knit sweaters" },
    outdoor: { name: "Outdoor", blurb: "Fleece, rain jackets and hiking boots" },
  },
  he: {
    casual: { name: "יומיומי", blurb: "ג'ינס, טי־שירטים וקפוצ'ונים" },
    sporty: { name: "ספורטיבי", blurb: "טרנינג, חולצות ספורט ונעלי ריצה" },
    smart: { name: "מחויט", blurb: "חולצות מכופתרות, סוודרים ובלייזר" },
    vintage: { name: "רטרו", blurb: "פסים, קורדרוי וסוודרים סרוגים" },
    outdoor: { name: "שטח", blurb: "פליז, מעילי גשם ונעלי הליכה" },
  },
};

export interface Namer {
  /** Label form: "Hoodie" / "קפוצ'ון" */
  item: (k: ItemKind) => string;
  /** In a sentence: "a hoodie" / "קפוצ'ון" */
  inline: (k: ItemKind) => string;
}

// Plural garments take no article in English
const NO_ARTICLE = /(s|jeans|chinos|joggers|flares)$/i;

export const namer = (lang: Lang, style: Style): Namer => {
  const table = (lang === "he" ? HE : EN)[style];
  return {
    item: (k) => table[k],
    inline: (k) => {
      const name = table[k];
      if (lang === "he") return name;
      const lower = name.replace(/^[A-Z](?![A-Z])/, (m) => m.toLowerCase());
      if (NO_ARTICLE.test(name)) return lower;
      return `${/^[aeiou]/i.test(name) ? "an" : "a"} ${lower}`;
    },
  };
};

/** Shoes name, using the waterproof variant when the day is wet */
export const shoeKind = (shoes: Shoes, wet: boolean): ItemKind => (shoes === "boots" && wet ? "bootsWet" : shoes);

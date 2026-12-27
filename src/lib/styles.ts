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
    tank: "Tank top", tee: "T-shirt", long: "Long-sleeve tee",
    overshirt: "Flannel shirt", sweater: "Hoodie", windbreaker: "Windbreaker", jacket: "Denim jacket", raincoat: "Rain jacket", coat: "Parka",
    shorts: "Denim shorts", pants: "Jeans",
    sneakers: "Sneakers", flipflops: "Flip-flops", boots: "Boots", bootsWet: "Waterproof boots",
  },
  sporty: {
    tank: "Training tank", tee: "Dri-fit tee", long: "Training top",
    overshirt: "Light zip top", sweater: "Track jacket", windbreaker: "Running jacket", jacket: "Shell jacket", raincoat: "Rain shell", coat: "Puffer",
    shorts: "Running shorts", pants: "Joggers",
    sneakers: "Running shoes", flipflops: "Slides", boots: "Trail shoes", bootsWet: "Waterproof trainers",
  },
  smart: {
    tank: "Linen tank", tee: "Polo shirt", long: "Oxford shirt",
    overshirt: "Cardigan", sweater: "V-neck knit", windbreaker: "Harrington jacket", jacket: "Blazer", raincoat: "Trench coat", coat: "Wool overcoat",
    shorts: "Chino shorts", pants: "Chinos",
    sneakers: "Loafers", flipflops: "Leather sandals", boots: "Chelsea boots", bootsWet: "Leather boots",
  },
  vintage: {
    tank: "Ribbed tank", tee: "Striped tee", long: "Striped long-sleeve",
    overshirt: "Bowling shirt", sweater: "Cable knit", windbreaker: "Coach jacket", jacket: "Corduroy jacket", raincoat: "Mac coat", coat: "Duffle coat",
    shorts: "High-waist shorts", pants: "Corduroy flares",
    sneakers: "Canvas high-tops", flipflops: "Strappy sandals", boots: "Desert boots", bootsWet: "Rubber boots",
  },
  outdoor: {
    tank: "Merino tank", tee: "Merino tee", long: "Base layer",
    overshirt: "Light fleece", sweater: "Fleece", windbreaker: "Wind shell", jacket: "Softshell", raincoat: "Hardshell", coat: "Down jacket",
    shorts: "Hiking shorts", pants: "Hiking pants",
    sneakers: "Trail runners", flipflops: "Sport sandals", boots: "Hiking boots", bootsWet: "Waterproof hiking boots",
  },
};

const HE: Record<Style, Names> = {
  casual: {
    tank: "גופייה", tee: "טי־שירט", long: "חולצה ארוכה",
    overshirt: "חולצת פלנל", sweater: "קפוצ'ון", windbreaker: "מעיל רוח", jacket: "ג'קט ג'ינס", raincoat: "מעיל גשם", coat: "פארקה",
    shorts: "שורט ג'ינס", pants: "ג'ינס",
    sneakers: "סניקרס", flipflops: "כפכפים", boots: "מגפיים", bootsWet: "נעליים עמידות למים",
  },
  sporty: {
    tank: "גופיית אימון", tee: "חולצת דרייפיט", long: "חולצת אימון ארוכה",
    overshirt: "עליונית דקה", sweater: "עליונית ספורט", windbreaker: "מעיל ריצה", jacket: "ג'קט טכני", raincoat: "מעיל גשם קל", coat: "מעיל פוך",
    shorts: "מכנס ריצה קצר", pants: "מכנס טרנינג",
    sneakers: "נעלי ריצה", flipflops: "כפכפי סלייד", boots: "נעלי שטח", bootsWet: "נעלי ספורט עמידות למים",
  },
  smart: {
    tank: "גופיית פשתן", tee: "חולצת פולו", long: "חולצה מכופתרת",
    overshirt: "קרדיגן", sweater: "סוודר וי", windbreaker: "ג'קט הרינגטון", jacket: "בלייזר", raincoat: "מעיל טרנץ'", coat: "מעיל צמר",
    shorts: "שורט צ'ינו", pants: "מכנסי צ'ינו",
    sneakers: "מוקסינים", flipflops: "סנדלי עור", boots: "מגפי צ'לסי", bootsWet: "נעלי עור עמידות",
  },
  vintage: {
    tank: "גופייה מצולעת", tee: "חולצת פסים", long: "חולצת פסים ארוכה",
    overshirt: "חולצת באולינג", sweater: "סוודר קלוע", windbreaker: "ג'קט קואץ'", jacket: "ג'קט קורדרוי", raincoat: "מעיל גשם קלאסי", coat: "מעיל דאפל",
    shorts: "שורט גבוה", pants: "מכנס קורדרוי רחב",
    sneakers: "סניקרס בד גבוהות", flipflops: "סנדלי רצועות", boots: "נעלי מדבר", bootsWet: "מגפי גומי",
  },
  outdoor: {
    tank: "גופיית מרינו", tee: "חולצת מרינו", long: "שכבת בסיס",
    overshirt: "פליז דק", sweater: "פליז", windbreaker: "מעיל רוח", jacket: "סופטשל", raincoat: "מעיל גשם טכני", coat: "מעיל פוך",
    shorts: "מכנס טיולים קצר", pants: "מכנס טיולים",
    sneakers: "נעלי שטח", flipflops: "סנדלי שטח", boots: "נעלי הליכה", bootsWet: "נעלי הליכה עמידות למים",
  },
};

export const STYLE_COPY: Record<Lang, Record<Style, { name: string; blurb: string }>> = {
  en: {
    casual: { name: "Casual", blurb: "Jeans, tees and hoodies" },
    sporty: { name: "Sporty", blurb: "Breathable, stretchy, ready to move" },
    smart: { name: "Smart", blurb: "Shirts, knits and tailored layers" },
    vintage: { name: "Retro", blurb: "Stripes, cord and old-school knits" },
    outdoor: { name: "Outdoor", blurb: "Technical layers for trails and weather" },
  },
  he: {
    casual: { name: "יומיומי", blurb: "ג'ינס, טי־שירטים וקפוצ'ונים" },
    sporty: { name: "ספורטיבי", blurb: "נושם, נמתח ומוכן לתנועה" },
    smart: { name: "מחויט", blurb: "מכופתרות, סריגים ושכבות מחויטות" },
    vintage: { name: "רטרו", blurb: "פסים, קורדרוי וסריגים של פעם" },
    outdoor: { name: "שטח", blurb: "שכבות טכניות לטיולים ולמזג אוויר" },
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

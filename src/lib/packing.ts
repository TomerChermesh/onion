import { Extra, Layer, Outfit } from "./recommend";
import { ItemKind, shoeKind } from "./styles";

export interface PackItem {
  /** A clothing kind, an accessory, or one of the basics */
  kind: ItemKind | Extra | "socks" | "underwear";
  count: number;
  group: "clothes" | "extras" | "basics";
}

const LAYER_ORDER: Layer[] = ["overshirt", "sweater", "windbreaker", "jacket", "raincoat", "coat"];
const EXTRA_ORDER: Extra[] = ["umbrella", "sunglasses", "cap", "sunscreen", "scarf", "beanie", "gloves"];

/**
 * A packing list from each day's outfit. A top a day, trousers last about three days and shorts two,
 * one of each layer and pair of shoes the trip needs, and every accessory any day calls for.
 */
export const packFor = (days: Outfit[]): PackItem[] => {
  const n = days.length;
  if (!n) return [];
  const list: PackItem[] = [];
  const count = <T,>(pick: (o: Outfit) => T) => {
    const m = new Map<T, number>();
    days.forEach((o) => m.set(pick(o), (m.get(pick(o)) ?? 0) + 1));
    return m;
  };

  const tops = count((o) => o.top);
  (["tank", "tee", "long"] as const).forEach((t) => tops.get(t) && list.push({ kind: t, count: tops.get(t)!, group: "clothes" }));

  const bottoms = count((o) => o.bottom);
  if (bottoms.get("shorts")) list.push({ kind: "shorts", count: Math.ceil(bottoms.get("shorts")! / 2), group: "clothes" });
  if (bottoms.get("pants")) list.push({ kind: "pants", count: Math.ceil(bottoms.get("pants")! / 3), group: "clothes" });

  const layers = new Set(days.flatMap((o) => o.layers));
  LAYER_ORDER.forEach((l) => layers.has(l) && list.push({ kind: l, count: 1, group: "clothes" }));

  // Waterproof boots cover dry boot days too
  const shoes = new Set(days.map((o) => shoeKind(o.shoes, o.wetShoes)));
  if (shoes.has("bootsWet")) shoes.delete("boots");
  (["sneakers", "flipflops", "boots", "bootsWet"] as const).forEach((s) => shoes.has(s) && list.push({ kind: s, count: 1, group: "clothes" }));

  const extras = new Set(days.flatMap((o) => o.extras));
  EXTRA_ORDER.forEach((e) => extras.has(e) && list.push({ kind: e, count: 1, group: "extras" }));

  // One spare of each, for the day something goes wrong
  list.push({ kind: "socks", count: n + 1, group: "basics" }, { kind: "underwear", count: n + 1, group: "basics" });
  return list;
};

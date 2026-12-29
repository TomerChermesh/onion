import { useEffect, useRef, useState } from "react";
import { TbAlertTriangle, TbDroplet, TbHanger, TbTemperature, TbWind } from "react-icons/tb";
import { Copy, deg, rainFmt, reasonFor, windFmt } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Outfit } from "../lib/recommend";
import { Namer, shoeKind, Style } from "../lib/styles";
import { itemArt } from "./Garments";
import { Peeker } from "./Peeker";

const cap = (s: string) => s.replace(/^(a |an )/, "").replace(/^./, (m) => m.toUpperCase());
const iso = (s: string) => `\u2066${s}\u2069`;

/**
 * The whole answer on one phone screen: what to wear in a line, every item small enough to fit in
 * two rows, and three chips for the weather. The hooded onion peeks from the corner, looks at
 * whatever you tap and says why it's there.
 */
export const Answer = ({
  outfit,
  c,
  unit,
  style,
  names,
  styleName,
  onChangeStyle,
  dayTitle,
  places,
  notes,
}: {
  outfit: Outfit;
  c: Copy;
  unit: Unit;
  style: Style;
  names: Namer;
  styleName: string;
  onChangeStyle: () => void;
  dayTitle: string;
  places: number;
  notes: string[];
}) => {
  const [taps, setTaps] = useState<Record<string, number>>({});
  const [said, setSaid] = useState<{ text: string; key: number } | null>(null);
  const [lookAt, setLookAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // A new day or outfit: the onion stops talking about the old one
  useEffect(() => setSaid(null), [outfit]);

  const say = (text: string, el: HTMLElement, kind?: string) => {
    const r = el.getBoundingClientRect();
    setLookAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    if (kind) setTaps((t) => ({ ...t, [kind]: (t[kind] ?? 0) + 1 }));
    setSaid({ text, key: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaid(null), 5000);
  };

  const lower = (s: string) => (c.dir === "ltr" ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const outer = [...outfit.layers].reverse();
  const headline = outer.length
    ? c.wearOver(cap(c.and(outer.map((l) => (c.dir === "ltr" ? names.inline(l) : names.item(l))))), c.dir === "ltr" ? names.inline(outfit.top) : names.item(outfit.top))
    : c.wearBare(names.item(outfit.top));
  const shoes = shoeKind(outfit.shoes, outfit.wetShoes);
  const extras = outfit.extras.map((e) => lower(cap(c.extra[e])));
  const subline = cap(c.and([lower(names.item(outfit.bottom)), lower(names.item(shoes)), ...extras]));

  const items = [
    ...outer.map((l) => ({ kind: l as string, label: names.item(l) })),
    { kind: outfit.top as string, label: names.item(outfit.top) },
    { kind: outfit.bottom as string, label: names.item(outfit.bottom) },
    { kind: shoes as string, label: names.item(shoes) },
    ...outfit.extras.map((e) => ({ kind: e as string, label: cap(c.extra[e]) })),
  ];

  const cols = items.length <= 4 ? items.length : Math.ceil(items.length / 2);

  // The weather chips: tap one and the onion gives the detail
  const where = (stop: string) => (places > 1 ? ` · ${stop}` : "");
  const lo = outfit.coldest;
  const hi = outfit.warmest;
  const flat = Math.abs(hi.value - lo.value) < 2;
  const rain = outfit.rain;
  const rainy = !!rain && (rain.chance >= 30 || rain.total >= 0.5);
  const gust = outfit.windiest;
  const chips = [
    {
      id: "temp",
      icon: <TbTemperature aria-hidden />,
      label: flat ? iso(deg((lo.value + hi.value) / 2, unit)) : iso(`${deg(lo.value, unit)}–${deg(hi.value, unit)}`),
      detail: flat ? c.allDay + where(lo.stop) : c.tempWhen(fmtHour(lo.t), fmtHour(hi.t)) + (lo.stop === hi.stop ? where(lo.stop) : ""),
      tone: "bg-card text-ink",
    },
    rainy
      ? {
          id: "rain",
          icon: <TbDroplet aria-hidden />,
          label: c.chipRain(fmtHour(rain!.from), Math.round(rain!.chance)),
          detail: c.rainWhen(fmtHour(rain!.from), rainFmt(rain!.total, unit), Math.round(rain!.chance)) + where(rain!.stop),
          tone: "bg-[#DCE8F4] text-[#2C4F73]",
        }
      : { id: "rain", icon: <TbDroplet aria-hidden />, label: c.dryDay, detail: c.dryDay, tone: "bg-card text-ink" },
    {
      id: "wind",
      icon: <TbWind aria-hidden />,
      label: outfit.windy ? c.windStrong : gust.value >= 25 ? c.windBreezy : c.windLight,
      detail: gust.value >= 15 ? c.windWhen(windFmt(gust.value, unit), fmtHour(gust.t)) + where(gust.stop) : c.windLight,
      tone: outfit.windy ? "bg-[#F7E0C8] text-[#8A4A16]" : "bg-card text-ink",
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-[#EADFCB] shadow-[inset_0_0_0_1px_rgba(42,31,23,0.06)]" aria-live="polite">
      {/* Linen texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(42,31,23,0.05) 0 1px, transparent 1px 5px)",
        }}
      />
      <div className="relative px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[14px] font-semibold text-[#8A4A16]">{dayTitle}</p>
          <button
            type="button"
            onClick={onChangeStyle}
            aria-label={`${styleName} · ${c.changeStyle}`}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full bg-card/90 px-2.5 text-[13px] font-medium text-ink/70 shadow-sm transition hover:bg-card hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
          >
            <TbHanger aria-hidden className="text-[16px]" />
            {styleName}
          </button>
        </div>
        <h1 className="mt-1.5 text-balance text-[1.45rem] font-bold leading-[1.18] tracking-tight text-ink sm:text-[2rem]">{headline}</h1>
        <p className="mt-1 text-[15px] leading-snug text-ink/70">{subline}</p>

        <ul
          className="mx-auto mt-3 grid max-w-[calc(var(--c)*84px)] gap-x-2 gap-y-2.5 [grid-template-columns:repeat(var(--c),minmax(0,1fr))] sm:mx-0 sm:max-w-[calc(var(--n)*104px)] sm:gap-x-3 sm:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
          // On a phone up to four in a row, else two even rows; on wider screens all in one row
          style={{ "--c": cols, "--n": items.length } as React.CSSProperties}
        >
          {items.map((it, i) => (
            <li key={`${style}-${it.kind}`}>
              <button
                type="button"
                onClick={(e) => say(reasonFor(it.kind, it.label, outfit, c, unit, fmtHour), e.currentTarget, it.kind)}
                aria-label={reasonFor(it.kind, it.label, outfit, c, unit, fmtHour)}
                className="flex w-full flex-col items-center gap-1 rounded-2xl outline-none transition-transform focus-visible:ring-2 focus-visible:ring-copper active:scale-95"
              >
                <span className="block w-full rounded-[14px] bg-[#F6EEDF]/80 p-0.5">
                  <span key={taps[it.kind] ?? 0} className={`block ${taps[it.kind] ? "wiggle" : ""}`}>
                    <svg viewBox="0 0 100 100" aria-hidden="true" className={`block w-full ${taps[it.kind] ? "" : "drop-in"}`} style={{ animationDelay: `${i * 60}ms` }}>
                      <g filter="url(#lift)">{itemArt(it.kind, style, `ans-${style}-${it.kind}`)}</g>
                    </svg>
                  </span>
                </span>
                <span className="w-full text-balance text-center text-[12px] leading-[1.15] text-ink/75">{it.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* The onion's corner: it peeks up here and talks in place of the chips */}
      <div className="relative mt-3 flex min-h-[72px] items-end ps-[76px] pe-3 pb-4 sm:ps-[96px] sm:pe-6">
        <Peeker className="absolute -bottom-1.5 start-2.5 w-[66px] sm:w-[80px]" lookAt={lookAt} />
        {said ? (
          <p
            key={said.key}
            className="bubble me-auto w-fit max-w-full rounded-2xl rounded-es-sm bg-card px-3.5 py-2.5 text-[14px] leading-snug text-ink shadow-[0_4px_14px_-6px_rgba(42,31,23,0.35)]"
          >
            {said.text}
          </p>
        ) : (
          <div className="flex flex-1 flex-wrap gap-1.5">
            {chips.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={(e) => say(ch.detail, e.currentTarget)}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-[13.5px] font-medium shadow-[0_1px_0_rgba(42,31,23,0.06)] transition active:scale-95 ${ch.tone}`}
              >
                <span className="text-[15px] opacity-80">{ch.icon}</span>
                {ch.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {notes.length > 0 && (
        <ul className="relative space-y-1 border-t border-ink/10 px-4 py-3 sm:px-6">
          {notes.map((n) => (
            <li key={n} className="flex items-start gap-2 text-[14px] text-ink/70">
              <TbAlertTriangle className="mt-[3px] shrink-0 text-copper" aria-hidden />
              {n}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

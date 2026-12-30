import { STYLE_COPY, STYLES, Style } from "../lib/styles";
import { Lang } from "../lib/plan";
import { garmentArt } from "./Garments";

/** One card per style, each showing that style's own top, layer and shoes so the difference is visible */
export const StylePicker = ({ value, lang, label, onChange }: { value: Style; lang: Lang; label: string; onChange: (s: Style) => void }) => (
  <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-3 py-5 sm:grid-cols-3 lg:grid-cols-5">
    {STYLES.map((st) => {
      const on = st === value;
      const copy = STYLE_COPY[lang][st];
      return (
        <button
          key={st}
          type="button"
          role="radio"
          aria-checked={on}
          onClick={() => onChange(st)}
          className={`group flex flex-col items-start rounded-2xl p-3 text-start transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper ${
            on ? "bg-[#EADFCB] ring-2 ring-ink" : "bg-ink/4 hover:bg-ink/[0.07]"
          }`}
        >
          <span className="flex w-full items-end justify-center gap-0.5" aria-hidden>
            {(["sweater", "jacket", "sneakers"] as const).map((k, i) => (
              <svg key={k} viewBox="0 0 100 100" className={`${i === 2 ? "w-[30%]" : "w-[36%]"} transition-transform duration-300 group-hover:-translate-y-0.5`}>
                {garmentArt(k, st, `pick-${st}-${k}`)}
              </svg>
            ))}
          </span>
          <span className="mt-2 text-[16px] font-semibold text-ink">{copy.name}</span>
          <span className="text-[13px] leading-snug text-ink/60">{copy.blurb}</span>
        </button>
      );
    })}
  </div>
);

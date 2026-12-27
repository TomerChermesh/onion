import { TbAlertTriangle } from "react-icons/tb";
import { Copy, deg, outfitSentence } from "../lib/i18n";
import { fmtHour } from "../lib/plan";
import { Moment, Outfit } from "../lib/recommend";
import { OnionFigure } from "./OnionFigure";

const time = (t: number) => fmtHour(t);

export const Result = ({ outfit, c, notes }: { outfit: Outfit; c: Copy; notes: string[] }) => {
  const slots: [string, string][] = [
    [c.slot.top, c.topName[outfit.top]],
    [c.slot.layers, outfit.layers.length ? c.and(outfit.layers.map((l) => c.layer[l])) : c.none],
    [c.slot.bottom, c.bottomName[outfit.bottom]],
    [c.slot.shoes, c.shoes(outfit.shoes, outfit.wetShoes)],
    [c.slot.extras, outfit.extras.length ? c.and(outfit.extras.map((e) => c.extra[e])) : c.none],
  ];

  const moment = (label: string, m: Moment, value: string) => (
    <div>
      <dt className="text-[14px] text-ink/55">{label}</dt>
      <dd className="text-[16px] text-ink">
        <span className="text-[22px] font-semibold tabular-nums">{value}</span>{" "}
        <span className="text-ink/65">{c.at(time(m.t), m.stop)}</span>
      </dd>
    </div>
  );

  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
      <div className="mx-auto w-full max-w-[260px] md:max-w-[330px]">
        <OnionFigure outfit={outfit} className="h-auto w-full drop-shadow-[0_18px_24px_rgba(42,31,23,0.12)]" />
      </div>

      <div>
        <h1 className="text-balance text-[2.6rem] font-bold leading-[1.02] tracking-tight text-ink sm:text-[3.6rem] lg:text-[4.2rem]">
          {c.count(outfit.count)}
        </h1>
        <p className="mt-4 max-w-[34ch] text-pretty text-[19px] leading-snug text-ink/80 sm:text-[21px]">{outfitSentence(c, outfit, time)}</p>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {slots.map(([k, v]) => (
            <div key={k}>
              <dt className="text-[14px] text-ink/55">{k}</dt>
              <dd className="text-[17px] font-medium text-ink first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <dl className="mt-6 grid gap-3 border-t border-ink/10 pt-5 sm:grid-cols-2">
          {moment(c.coldest, outfit.coldest, deg(outfit.coldest.value))}
          {moment(c.warmest, outfit.warmest, deg(outfit.warmest.value))}
          {outfit.wettest.value >= 30 && moment(c.rain, outfit.wettest, `${Math.round(outfit.wettest.value)}%`)}
        </dl>

        {notes.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {notes.map((n) => (
              <li key={n} className="flex items-start gap-2 text-[15px] text-ink/70">
                <TbAlertTriangle className="mt-[3px] shrink-0 text-copper" aria-hidden />
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

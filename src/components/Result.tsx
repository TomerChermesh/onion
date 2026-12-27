import { TbAlertTriangle } from "react-icons/tb";
import { Copy, deg, outfitSentence } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Moment, Outfit } from "../lib/recommend";
import { FlatLay } from "./FlatLay";

const time = (t: number) => fmtHour(t);

export const Result = ({ outfit, c, notes, unit }: { outfit: Outfit; c: Copy; notes: string[]; unit: Unit }) => {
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
    <div className="grid gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-6">
      <div className="md:col-start-2 md:self-end">
        <h1 className="text-balance text-[2.6rem] font-bold leading-[1.02] tracking-tight text-ink sm:text-[3.6rem] lg:text-[4.2rem]">
          {c.count(outfit.count)}
        </h1>
        <p className="mt-4 max-w-[34ch] text-pretty text-[19px] leading-snug text-ink/80 sm:text-[21px]">{outfitSentence(c, outfit, time, unit)}</p>
      </div>

      <div className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center">
        <FlatLay outfit={outfit} c={c} />
      </div>

      <div className="md:col-start-2">
        <dl className="grid gap-3 border-t border-ink/10 pt-5 sm:grid-cols-2">
          {moment(c.coldest, outfit.coldest, deg(outfit.coldest.value, unit))}
          {moment(c.warmest, outfit.warmest, deg(outfit.warmest.value, unit))}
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

import { TbAlertTriangle, TbDroplet, TbInfoCircle, TbTemperature, TbWind } from "react-icons/tb";
import { Copy, deg, outfitSentence, rainFmt, weatherNote, windFmt } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Moment, Outfit } from "../lib/recommend";
import { Namer, Style } from "../lib/styles";
import { FlatLay } from "./FlatLay";

const time = (t: number) => fmtHour(t);

export const Result = ({
  outfit,
  c,
  notes,
  unit,
  onHow,
  style,
  names,
  styleName,
  onChangeStyle,
}: {
  outfit: Outfit;
  c: Copy;
  notes: string[];
  unit: Unit;
  onHow: () => void;
  style: Style;
  names: Namer;
  styleName: string;
  onChangeStyle: () => void;
}) => {
  const fact = (icon: React.ReactNode, label: string, value: string, detail: string) => (
    <div className="flex gap-3">
      <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-[19px] text-ink/70">{icon}</span>
      <div className="min-w-0">
        <dt className="text-[14px] text-ink/55">{label}</dt>
        <dd className="text-[16px] text-ink">
          <span className="text-[21px] font-semibold tabular-nums">{value}</span> <span className="text-ink/65">{detail}</span>
        </dd>
      </div>
    </div>
  );

  const temp = (label: string, m: Moment) =>
    fact(<TbTemperature aria-hidden />, label, deg(m.value, unit), `${c.at(time(m.t), m.stop)} · ${c.airShort} ${deg(m.air, unit)}`);

  const rain = outfit.rain;
  const weather = weatherNote(c, outfit, time, unit);

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-6">
      <div className="md:col-start-2 md:self-end">
        <h1 className="text-balance text-[2.6rem] font-bold leading-[1.02] tracking-tight text-ink sm:text-[3.6rem] lg:text-[4.2rem]">
          {c.count(outfit.count)}
        </h1>
        <p className="mt-4 max-w-[36ch] text-pretty text-[19px] leading-snug text-ink/80 sm:text-[21px]">
          {outfitSentence(c, outfit, time, unit, names)}
          {weather && <> {weather}</>}
        </p>
      </div>

      <div className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center">
        <FlatLay outfit={outfit} c={c} style={style} names={names} styleName={styleName} onChangeStyle={onChangeStyle} unit={unit} />
      </div>

      <div className="md:col-start-2">
        <dl className="grid gap-4 border-t border-ink/10 pt-5 sm:grid-cols-2">
          {temp(`${c.coldest} (${c.feelsShort})`, outfit.coldest)}
          {temp(`${c.warmest} (${c.feelsShort})`, outfit.warmest)}
          {fact(
            <TbDroplet aria-hidden className={rain && rain.chance >= 40 ? "text-[#3E6E9E]" : ""} />,
            c.rainLabel,
            rain ? c.rainAmount(Math.round(rain.chance), rainFmt(rain.total, unit)) : c.noRain,
            rain ? c.at(time(rain.from), rain.stop) : "",
          )}
          {fact(
            <TbWind aria-hidden className={outfit.windy ? "text-copper" : ""} />,
            c.gustLabel,
            outfit.windiest.value >= 15 ? windFmt(outfit.windiest.value, unit) : c.calm,
            outfit.windiest.value >= 15 ? c.at(time(outfit.windiest.t), outfit.windiest.stop) : "",
          )}
        </dl>

        {notes.length > 0 && (
          <ul className="mt-5 space-y-1.5">
            {notes.map((n) => (
              <li key={n} className="flex items-start gap-2 text-[15px] text-ink/70">
                <TbAlertTriangle className="mt-[3px] shrink-0 text-copper" aria-hidden />
                {n}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onHow}
          className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-ink/70 underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ink"
        >
          <TbInfoCircle aria-hidden /> {c.howLink}
        </button>
      </div>
    </div>
  );
};

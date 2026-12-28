import { TbAlertTriangle, TbDroplet, TbInfoCircle, TbTemperature, TbWind } from "react-icons/tb";
import { Copy, deg, outfitSentence, rainFmt, weatherNote, windFmt } from "../lib/i18n";
import { fmtHour, Unit } from "../lib/plan";
import { Outfit } from "../lib/recommend";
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
  places,
  dayTitle,
}: {
  places: number;
  dayTitle: string;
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
  // One line per thing that changes what you wear, with the detail kept small
  const row = (icon: React.ReactNode, head: string, detail: string, tone = "text-ink/70") => (
    <li className="flex items-center gap-3 py-3">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-[19px] ${tone}`}>{icon}</span>
      <div className="min-w-0">
        <div className="text-[18px] font-semibold leading-tight text-ink">{head}</div>
        {detail && <div className="mt-0.5 text-[15px] leading-snug text-ink/60">{detail}</div>}
      </div>
    </li>
  );
  // Name the place only when the plan has more than one
  const where = (stop: string) => (places > 1 ? ` · ${stop}` : "");
  const iso = (s: string) => `\u2066${s}\u2069`;

  const lo = outfit.coldest;
  const hi = outfit.warmest;
  const flat = Math.abs(hi.value - lo.value) < 2;
  const tempHead = flat ? c.feelsFlat(iso(deg((lo.value + hi.value) / 2, unit))) : c.feelsSpan(iso(`${deg(lo.value, unit)}–${deg(hi.value, unit)}`));
  const tempDetail = flat ? c.allDay + where(lo.stop) : c.tempWhen(time(lo.t), time(hi.t)) + (lo.stop === hi.stop ? where(lo.stop) : "");

  const rain = outfit.rain;
  const rainHead = !rain ? c.dryDay : rain.total >= 5 ? c.rainHeavy : rain.chance >= 60 ? c.rainLikely : c.rainMaybe;
  const rainDetail = rain ? c.rainWhen(time(rain.from), rainFmt(rain.total, unit), Math.round(rain.chance)) + where(rain.stop) : "";

  const gust = outfit.windiest;
  const windHead = outfit.windy ? c.windStrong : gust.value >= 25 ? c.windBreezy : c.windLight;
  const windDetail = gust.value >= 15 ? c.windWhen(windFmt(gust.value, unit), time(gust.t)) + where(gust.stop) : "";

  const weather = weatherNote(c, outfit, time, unit);

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-6">
      <div className="md:col-start-2 md:self-end">
        <p className="mb-2 text-[15px] font-semibold text-copper">{dayTitle}</p>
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
        <ul className="divide-y divide-ink/10 border-t border-ink/10">
          {row(<TbTemperature aria-hidden />, tempHead, tempDetail)}
          {row(<TbDroplet aria-hidden />, rainHead, rainDetail, rain && rain.chance >= 40 ? "text-[#3E6E9E]" : "text-ink/70")}
          {row(<TbWind aria-hidden />, windHead, windDetail, outfit.windy ? "text-copper" : "text-ink/70")}
        </ul>

        {notes.length > 0 && (
          <ul className="mt-3 space-y-1.5">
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
          className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-ink/70 underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ink"
        >
          <TbInfoCircle aria-hidden /> {c.howLink}
        </button>
      </div>
    </div>
  );
};

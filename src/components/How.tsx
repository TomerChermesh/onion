import { ALL_SOURCES, REGIONAL_SOURCES, SourceId } from "../../shared/types";
import { Copy, deg, SOURCE_LINKS, SOURCE_NAMES } from "../lib/i18n";
import { Unit } from "../lib/plan";
import { ItemKind, Namer } from "../lib/styles";


// Mirrors layersFor() in lib/recommend.ts
const ROWS: [number | null, number | null, string[]][] = [
  [21, null, []],
  [17, 21, ["overshirt"]],
  [12, 17, ["sweater"]],
  [7, 12, ["sweater", "jacket"]],
  [null, 7, ["sweater", "coat"]],
];

export const How = ({
  c,
  enabled,
  off,
  unit,
  climateNote,
  names,
}: {
  c: Copy;
  enabled: SourceId[];
  off: SourceId[];
  unit: Unit;
  climateNote: string | null;
  names: Namer;
}) => {
  const range = (lo: number | null, hi: number | null) =>
    lo == null ? `< ${deg(hi!, unit)}` : hi == null ? `≥ ${deg(lo, unit)}` : `${deg(lo, unit)}–${deg(hi, unit)}`;

  return (
    <div className="mx-auto max-w-3xl space-y-10 py-8 sm:py-12">
      <section>
        <h1 className="text-[2.4rem] font-bold leading-none tracking-tight text-ink sm:text-[3rem]">{c.howTitle}</h1>
        <div className="mt-5 space-y-3 text-[17px] leading-relaxed text-ink/80">
          {c.how.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {climateNote && <p className="mt-4 rounded-2xl bg-card px-4 py-3 text-[16px] text-ink/80">{climateNote}</p>}
      </section>

      <section>
        <h2 className="text-[1.5rem] font-bold tracking-tight text-ink">{c.thresholdsTitle}</h2>
        <table className="mt-4 w-full overflow-hidden rounded-2xl bg-card text-[16px]">
          <thead>
            <tr className="text-start text-[14px] text-ink/55">
              <th className="px-4 py-3 text-start font-normal">{c.thresholdHead[0]}</th>
              <th className="px-4 py-3 text-start font-normal">{c.thresholdHead[1]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {ROWS.map(([lo, hi, layers]) => (
              <tr key={`${lo}-${hi}`}>
                <td className="px-4 py-3 font-medium tabular-nums text-ink" dir="ltr" style={{ textAlign: "start" }}>
                  {range(lo, hi)}
                </td>
                <td className="px-4 py-3 text-ink/80">
                  {layers.length ? c.and(layers.map((l, i) => (i ? names.inline(l as ItemKind) : names.item(l as ItemKind)))) : c.none}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-[1.5rem] font-bold tracking-tight text-ink">{c.sourcesTitle}</h2>
        <ul className="mt-4 divide-y divide-ink/10 rounded-2xl bg-card">
          {ALL_SOURCES.map((id) => {
            const connected = enabled.includes(id);
            const on = connected && !off.includes(id);
            const status = !connected ? c.sourceOff : off.includes(id) ? c.sourceUserOff : REGIONAL_SOURCES.includes(id) ? c.sourceUsOnly : c.sourceOn;
            return (
              <li key={id} className="flex items-center justify-between gap-3 px-4 py-3 text-[16px]">
                <a
                  href={SOURCE_LINKS[id]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
                >
                  {SOURCE_NAMES[id]}
                </a>
                <span className={`flex items-center gap-2 text-[14px] ${on ? "text-sprout" : "text-ink/50"}`}>
                  <span className={`h-2 w-2 rounded-full ${on ? "bg-sprout" : "bg-ink/25"}`} aria-hidden />
                  {status}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};

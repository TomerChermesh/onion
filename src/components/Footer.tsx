import { TbBrandGithub } from "react-icons/tb";
import { SourceId } from "../../shared/types";
import { Copy, SOURCE_LINKS, SOURCE_NAMES } from "../lib/i18n";
import { Logo } from "./OnionMark";

const ALL: SourceId[] = ["open-meteo", "met-norway", "google", "accuweather"];
const link = "underline decoration-ink/25 underline-offset-4 hover:decoration-ink";

export const Footer = ({ c, enabled, compact = false }: { c: Copy; enabled: SourceId[]; compact?: boolean }) => (
  <>
    {!compact && (
    <section className="bg-paper/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 className="text-[1.75rem] font-bold tracking-tight text-ink">{c.howTitle}</h2>
          <div className="mt-4 max-w-[60ch] space-y-3 text-[17px] leading-relaxed text-ink/80">
            {c.how.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-[1.25rem] font-semibold text-ink">{c.sourcesTitle}</h2>
          <ul className="mt-4 divide-y divide-ink/10 rounded-2xl bg-card">
            {ALL.map((id) => {
              const on = enabled.includes(id);
              return (
                <li key={id} className="flex items-center justify-between gap-3 px-4 py-3 text-[16px]">
                  <a href={SOURCE_LINKS[id]} target="_blank" rel="noopener noreferrer" className={`text-ink ${link}`}>
                    {SOURCE_NAMES[id]}
                  </a>
                  <span className={`flex items-center gap-2 text-[14px] ${on ? "text-sprout" : "text-ink/50"}`}>
                    <span className={`h-2 w-2 rounded-full ${on ? "bg-sprout" : "bg-ink/25"}`} aria-hidden />
                    {on ? c.sourceOn : c.sourceOff}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
    )}

    <footer className="bg-ink text-paper/80">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 className="text-[1.15rem] font-semibold text-paper">{c.disclaimerTitle}</h2>
        <div className="mt-3 grid gap-3 text-[14px] leading-relaxed md:grid-cols-2 md:gap-x-10">
          {c.disclaimers.map((d) => (
            <p key={d}>{d}</p>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-paper/65">{c.credits}</p>
        <p className="mt-2 text-[14px] text-paper/65" dir="ltr">
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Open-Meteo
          </a>{" "}
          ·{" "}
          <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            MET Norway
          </a>{" "}
          ·{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            OpenStreetMap
          </a>
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-6">
          <div className="flex items-center gap-4">
            <Logo compact light />
            <span className="text-[14px]">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[15px]">
            <a href="https://tomerchermesh.com" target="_blank" rel="noopener noreferrer" className="hover:text-paper">
              {c.madeBy}
            </a>
            <a href="https://github.com/TomerChermesh/onion" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-paper">
              <TbBrandGithub aria-hidden /> {c.github}
            </a>
          </div>
        </div>
      </div>
    </footer>
  </>
);

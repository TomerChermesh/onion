import { TbBrandGithub } from "react-icons/tb";
import { CoffeeCard } from "./Coffee";
import { Copy } from "../lib/i18n";
import { Logo } from "./OnionMark";

export const Footer = ({ c }: { c: Copy }) => (
  <>
    <footer className="bg-ink text-paper/80">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <CoffeeCard c={c} />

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
          <a href="https://www.weatherapi.com/" title="Free Weather API" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Powered by WeatherAPI.com
          </a>{" "}
          ·{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            OpenStreetMap
          </a>
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-6">
          <div className="flex items-center gap-4">
            <Logo compact light />
            <span className="text-[14px]">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[15px]">
            <span>
              {c.madeBy}{" "}
              <a
                href="https://tomerchermesh.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-paper underline decoration-peel/60 underline-offset-4 hover:decoration-peel"
              >
                {c.author}
              </a>
            </span>
            <a href="/privacy.html" className="underline-offset-4 hover:text-paper hover:underline">
              {c.privacy}
            </a>
            <a
              href="https://github.com/TomerChermesh/onion"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-paper"
            >
              <TbBrandGithub aria-hidden /> {c.github}
            </a>
          </div>
        </div>
      </div>
    </footer>
  </>
);

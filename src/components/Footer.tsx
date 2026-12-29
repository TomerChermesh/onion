import { TbBrandGithub, TbCoffee } from "react-icons/tb";
import { Copy } from "../lib/i18n";

const COFFEE = "https://buymeacoffee.com/tomerchermesh";
const link = "underline decoration-ink/25 underline-offset-4 hover:decoration-ink";

/**
 * A slim footer on every screen: a coffee, who made it, privacy, and the attribution WeatherAPI asks
 * for. The longer disclaimers and credits live in Settings › About.
 */
export const Footer = ({ c }: { c: Copy }) => (
  <footer className="mx-auto max-w-xl px-5 pb-6 pt-10 text-[13px] text-ink/55 sm:px-8 md:max-w-2xl">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-ink/10 pt-5">
      <a
        href={COFFEE}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-copper px-4 text-[14px] font-semibold text-paper shadow-[0_3px_0_#9A5A1F] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_#9A5A1F]"
      >
        <TbCoffee aria-hidden className="text-[17px]" /> {c.coffeeButton}
      </a>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>
          {c.madeBy}{" "}
          <a href="https://tomerchermesh.com" target="_blank" rel="noopener noreferrer" className={`font-medium text-ink/80 ${link}`}>
            {c.author}
          </a>
        </span>
        <a href="/privacy.html" className={link}>
          {c.privacy}
        </a>
        <a href="https://www.weatherapi.com/" title="Free Weather API" target="_blank" rel="noopener noreferrer" className={link} dir="ltr">
          Powered by WeatherAPI.com
        </a>
      </p>
    </div>
  </footer>
);

/** Settings › About: what to keep in mind, where the data comes from, and the code */
export const About = ({ c }: { c: Copy }) => (
  <div className="space-y-3 py-4 text-[15px] leading-relaxed text-ink/75">
    {c.disclaimers.map((d) => (
      <p key={d}>{d}</p>
    ))}
    <p className="text-ink/60">{c.credits}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-[14px]" dir="ltr">
      <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className={link}>
        Open-Meteo
      </a>
      <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" className={link}>
        MET Norway
      </a>
      <a href="https://www.weatherapi.com/" title="Free Weather API" target="_blank" rel="noopener noreferrer" className={link}>
        Powered by WeatherAPI.com
      </a>
      <a href="https://pirateweather.net/" target="_blank" rel="noopener noreferrer" className={link}>
        Pirate Weather
      </a>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className={link}>
        OpenStreetMap
      </a>
    </p>
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px]">
      <a href="/privacy.html" className={link}>
        {c.privacy}
      </a>
      <a href="https://github.com/TomerChermesh/onion" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 ${link}`}>
        <TbBrandGithub aria-hidden /> {c.github}
      </a>
    </p>
  </div>
);

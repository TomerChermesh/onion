import { TbCurrentLocation, TbLoader2 } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Lang, Place } from "../lib/plan";
import { Peeker } from "./Peeker";
import { PlaceSearch } from "./PlaceSearch";

/** Shown until there's a place to forecast: from the device location or a search */
export const Onboarding = ({
  c,
  lang,
  busy,
  message,
  onLocate,
  onPick,
}: {
  c: Copy;
  lang: Lang;
  busy: boolean;
  message: string | null;
  onLocate: () => void;
  onPick: (p: Place) => void;
}) => (
  <section
    className="relative mx-auto mb-16 mt-8 max-w-2xl rounded-[28px] bg-[#EADFCB] px-6 pb-32 pt-9 sm:mb-24 sm:mt-14 sm:px-10 sm:pb-12 sm:pe-48"
    aria-labelledby="onboard-title"
  >
    <h1 id="onboard-title" className="text-balance text-[2.3rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-[3rem]">
      {c.onboardTitle}
    </h1>
    <p className="mt-3 max-w-[42ch] text-[18px] leading-snug text-ink/75">{c.onboardBody}</p>
    <div className="relative z-20 mt-6 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onLocate}
        disabled={busy}
        className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-5 text-[16px] font-medium text-paper transition hover:bg-ink/90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-60"
      >
        {busy ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbCurrentLocation aria-hidden />}
        {busy ? c.locating : c.useLocation}
      </button>
      <PlaceSearch value="" lang={lang} c={c} onPick={onPick} />
    </div>
    {message && (
      <p role="status" className="relative z-10 mt-4 text-[15px] text-ink/75">
        {message}
      </p>
    )}
    {/* Clipped on its own so the search suggestions can still hang below the card */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden rounded-b-[28px]">
      <Peeker className="absolute -bottom-3 inset-e-8 w-[120px] sm:inset-e-10 sm:w-[140px]" />
    </div>
  </section>
);

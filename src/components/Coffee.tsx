import { TbCoffee } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Peeker } from "./Peeker";

const LINK = "https://buymeacoffee.com/tomerchermesh";

/** Buy me a coffee, in Onion's own look: a linen card with the hooded onion and a warm pill button */
export const CoffeeCard = ({ c }: { c: Copy }) => (
  <div className="relative mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 overflow-hidden rounded-[24px] bg-[#EADFCB] py-5 pe-5 ps-28 text-ink sm:ps-32">
    <Peeker className="absolute -bottom-3 inset-s-5 w-[84px] sm:w-[92px]" />
    <p className="max-w-[46ch] text-[16px] leading-snug text-ink/80">{c.coffeeText}</p>
    <a
      href={LINK}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-copper px-5 text-[16px] font-semibold text-card shadow-[0_3px_0_#9A5A1F] transition hover:-translate-y-0.5 hover:shadow-[0_5px_0_#9A5A1F] active:translate-y-0.5 active:shadow-[0_1px_0_#9A5A1F] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peel"
    >
      <TbCoffee className="text-[20px] transition-transform group-hover:-rotate-12" aria-hidden />
      {c.coffeeButton}
    </a>
  </div>
);

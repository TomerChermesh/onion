import { IconType } from "react-icons";
import { TbBike, TbBus, TbCar, TbWalk } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Mode, MODES } from "../lib/plan";

export const MODE_ICONS: Record<Mode, IconType> = { walk: TbWalk, transit: TbBus, bike: TbBike, car: TbCar };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Four big buttons for how you usually get around */
export const ModePicker = ({ value, onChange, c }: { value: Mode; onChange: (m: Mode) => void; c: Copy }) => (
  <div role="radiogroup" aria-label={c.modeTitle} className="grid grid-cols-4 gap-2">
    {MODES.map((m) => {
      const Icon = MODE_ICONS[m];
      const on = m === value;
      return (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={on}
          onClick={() => onChange(m)}
          className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-[14px] font-medium leading-tight transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper ${
            on ? "bg-ink text-paper" : "bg-ink/[0.05] text-ink/75 hover:bg-ink/[0.08]"
          }`}
        >
          <Icon size={24} aria-hidden />
          <span className="text-center">{cap(c.modeNames[m])}</span>
        </button>
      );
    })}
  </div>
);

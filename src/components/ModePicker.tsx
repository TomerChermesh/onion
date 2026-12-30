import { IconType } from "react-icons";
import { TbBike, TbBus, TbCar, TbCheck, TbMotorbike, TbWalk } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Mode, MODES } from "../lib/plan";

export const MODE_ICONS: Record<Mode, IconType> = { walk: TbWalk, transit: TbBus, bike: TbBike, motorbike: TbMotorbike, car: TbCar };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Big toggle buttons for every way you get around; at least one stays on */
export const ModePicker = ({ value, onChange, c }: { value: Mode[]; onChange: (m: Mode[]) => void; c: Copy }) => (
  <div role="group" aria-label={c.modeTitle} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
    {MODES.map((m) => {
      const Icon = MODE_ICONS[m];
      const on = value.includes(m);
      const only = on && value.length === 1;
      return (
        <button
          key={m}
          type="button"
          aria-pressed={on}
          aria-disabled={only || undefined}
          title={only ? c.modeKeepOne : undefined}
          onClick={() => !only && onChange(on ? value.filter((x) => x !== m) : MODES.filter((x) => x === m || value.includes(x)))}
          className={`relative flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-[14px] font-medium leading-tight transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper ${
            on ? "bg-ink text-paper" : "bg-ink/5 text-ink/75 hover:bg-ink/8"
          }`}
        >
          {on && <TbCheck aria-hidden className="absolute end-2 top-2 text-[14px] text-paper/80" />}
          <Icon size={24} aria-hidden />
          <span className="text-center">{cap(c.modeNames[m])}</span>
        </button>
      );
    })}
  </div>
);

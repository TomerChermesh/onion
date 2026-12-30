/** Two-option switch with a sliding knob, the same feel as the day switch */
export const Choice = <T extends string>({
  label,
  value,
  options,
  onChange,
  small,
}: {
  label: string;
  value: T;
  /** A slimmer switch that sits inside a list row */
  small?: boolean;
  options: [
    { value: T; label: string; lang?: string; dir?: "ltr" | "rtl" },
    { value: T; label: string; lang?: string; dir?: "ltr" | "rtl" },
  ];
  onChange: (v: T) => void;
}) => {
  const second = value === options[1].value;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          onChange(second ? options[0].value : options[1].value);
        }
      }}
      className={`relative flex shrink-0 rounded-full bg-ink/[0.07] p-1 focus-within:ring-2 focus-within:ring-copper focus-within:ring-offset-2 ${small ? "h-9 w-[132px]" : "h-12 w-[148px]"}`}
    >
      <span
        aria-hidden
        className={`absolute top-1 ${small ? "h-7" : "h-10"} w-[calc(50%-4px)] rounded-full bg-card shadow-[0_2px_6px_rgba(42,31,23,0.18)] transition-all duration-500 ease-[cubic-bezier(0.3,1.4,0.5,1)] ${
          second ? "inset-s-[50%]" : "inset-s-1"
        }`}
      />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          lang={o.lang}
          dir={o.dir}
          aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1}
          onClick={() => onChange(o.value)}
          className={`relative z-10 flex-1 ${small ? "text-[14px]" : "text-[17px]"} font-semibold transition-colors focus-visible:outline-hidden ${value === o.value ? "text-ink" : "text-ink/50"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
};

/** An on/off switch */
export const Toggle = ({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-60 ${
      checked ? "bg-sprout" : "bg-ink/20"
    }`}
  >
    <span
      aria-hidden
      className={`absolute top-1 h-6 w-6 rounded-full bg-card shadow transition-all duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)] ${
        checked ? "inset-s-7" : "inset-s-1"
      }`}
    />
  </button>
);

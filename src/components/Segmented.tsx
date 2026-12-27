interface Option<T extends string> {
  value: T;
  label: string;
}

/** A small radio group that looks like a pill switch */
export const Segmented = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-ink/[0.06] p-1">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`min-h-[36px] rounded-full px-4 text-[15px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper ${
          value === o.value ? "bg-card font-medium text-ink shadow-sm" : "text-ink/65 hover:text-ink"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

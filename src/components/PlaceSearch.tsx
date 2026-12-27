import { useEffect, useId, useRef, useState } from "react";
import { TbMapPin } from "react-icons/tb";
import { GeoPlace } from "../../shared/types";
import { searchPlaces } from "../lib/api";
import { Copy } from "../lib/i18n";
import { Lang } from "../lib/plan";

export const PlaceSearch = ({ value, lang, c, onPick }: { value: string; lang: Lang; c: Copy; onPick: (p: GeoPlace) => void }) => {
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<GeoPlace[] | null>(null);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => setText(value), [value]);

  useEffect(() => {
    if (!open || text.trim().length < 2 || text === value) return;
    let stale = false;
    const timer = setTimeout(() => {
      searchPlaces(text, lang)
        .then((r) => !stale && (setResults(r), setActive(-1)))
        .catch(() => !stale && setResults([]));
    }, 350);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [text, open, value, lang]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (p: GeoPlace) => {
    onPick(p);
    setText(p.name);
    setOpen(false);
    setResults(null);
  };

  const showList = open && results !== null && text !== value;

  return (
    <div ref={wrap} className="relative min-w-0 basis-full sm:basis-0 sm:flex-1">
      <TbMapPin className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink/45" aria-hidden />
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(a + 1, results!.length - 1)));
          if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
          if (e.key === "Enter" && results![active]) (e.preventDefault(), pick(results![active]));
          if (e.key === "Escape") (setOpen(false), setText(value));
        }}
        placeholder={c.placeSearch}
        aria-label={c.placeSearch}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        className="h-11 w-full rounded-xl border border-ink/15 bg-card ps-9 pe-3 text-[16px] font-medium text-ink outline-none transition focus:border-copper focus:ring-2 focus:ring-copper/25"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-ink/10 bg-card shadow-lg"
        >
          {results!.length === 0 && <li className="px-3 py-2.5 text-[15px] text-ink/60">{c.noPlaces}</li>}
          {results!.map((p, i) => (
            <li key={`${p.lat},${p.lon},${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(p)}
                className={`block w-full px-3 py-2.5 text-start ${i === active ? "bg-peel/25" : "hover:bg-ink/[0.04]"}`}
              >
                <span className="block text-[15px] font-medium text-ink">{p.name}</span>
                {p.detail && <span className="block truncate text-[13px] text-ink/55">{p.detail}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

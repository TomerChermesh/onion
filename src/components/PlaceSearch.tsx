import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconType } from "react-icons";
import { TbArrowRight, TbBuildingCommunity, TbClock, TbCurrentLocation, TbHome, TbLoader2, TbMapPin, TbRoad, TbSearch, TbX } from "react-icons/tb";
import { GeoPlace } from "../../shared/types";
import { searchPlaces } from "../lib/api";
import { Copy } from "../lib/i18n";
import { Lang } from "../lib/plan";

/*
 * Search-as-you-type for places. On a phone, tapping the box opens a full-screen search, like a
 * maps app: a big box, your current location, recent places, and results that scroll on their
 * own above the keyboard. On a wide screen the results drop down under the box. Results come back
 * as you type (from the start of a name, so "רמת ה" already finds רמת השרון), ranked by how well
 * they match, what kind of place they are and how close they are to you.
 */

const KIND_ICON: Record<NonNullable<GeoPlace["kind"]>, IconType> = {
  city: TbBuildingCommunity,
  area: TbMapPin,
  street: TbRoad,
  address: TbHome,
  poi: TbMapPin,
};

const RECENT_KEY = "onion:recent-places";
const readRecent = (): GeoPlace[] => {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(list) ? list.slice(0, 5) : [];
  } catch {
    return [];
  }
};
const remember = (p: GeoPlace) => {
  try {
    const list = [p, ...readRecent().filter((x) => x.name !== p.name || Math.abs(x.lat - p.lat) > 0.01)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // No storage: recent places just aren't kept
  }
};

// Answers already fetched in this visit, so going back a letter is instant
const memo = new Map<string, GeoPlace[]>();

const narrow = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

/** The part of the name that matches what was typed, in bold */
const Highlight = ({ name, q }: { name: string; q: string }) => {
  const at = name.toLowerCase().indexOf(q.trim().toLowerCase());
  if (!q.trim() || at < 0) return <>{name}</>;
  const end = at + q.trim().length;
  return (
    <>
      {name.slice(0, at)}
      <b className="font-bold">{name.slice(at, end)}</b>
      {name.slice(end)}
    </>
  );
};

export const PlaceSearch = ({
  value,
  lang,
  c,
  onPick,
  near,
  onLocate,
  startOpen,
  onClose,
}: {
  value: string;
  lang: Lang;
  c: Copy;
  onPick: (p: GeoPlace) => void;
  /** Results near here come first */
  near?: { lat: number; lon: number } | null;
  /** Offers "Use my location" at the top of the list */
  onLocate?: () => void;
  /** Open straight into the search (the location sheet) */
  startOpen?: boolean;
  onClose?: () => void;
}) => {
  const [text, setText] = useState(startOpen ? "" : value);
  const [open, setOpen] = useState(!!startOpen);
  const [sheet, setSheet] = useState(!!startOpen);
  const [results, setResults] = useState<GeoPlace[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent] = useState(readRecent);
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const sheetInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!sheet) setText(value);
  }, [value, sheet]);

  const query = text.trim();
  useEffect(() => {
    if (!open || query.length < 2 || (!sheet && text === value)) {
      setResults(null);
      setLoading(false);
      return;
    }
    const key = `${lang}:${near ? `${near.lat.toFixed(1)},${near.lon.toFixed(1)}` : "-"}:${query.toLowerCase()}`;
    const hit = memo.get(key);
    if (hit) {
      setResults(hit);
      setActive(-1);
      return;
    }
    let stale = false;
    setLoading(true);
    const timer = setTimeout(() => {
      searchPlaces(query, lang, near)
        .then((r) => {
          memo.set(key, r);
          if (!stale) (setResults(r), setActive(-1));
        })
        .catch(() => !stale && setResults([]))
        .finally(() => !stale && setLoading(false));
    }, 180);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, open, sheet, text, value, lang, near]);

  useEffect(() => {
    if (sheet) return;
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [sheet]);

  useEffect(() => {
    if (!sheet) return;
    sheetInput.current?.focus();
    // The page behind stays still while the search is open
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [sheet]);

  const closeAll = useCallback(() => {
    setOpen(false);
    setSheet(false);
    setResults(null);
    setText(value);
    onClose?.();
  }, [value, onClose]);

  const pick = (p: GeoPlace) => {
    remember(p);
    onPick(p);
    setText(p.name);
    setOpen(false);
    setSheet(false);
    setResults(null);
    onClose?.();
  };

  const list = results ?? (query.length < 2 ? recent : []);
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return closeAll();
    if (!list.length) return;
    if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(a + 1, list.length - 1)));
    if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
    if (e.key === "Enter" && list[active]) (e.preventDefault(), pick(list[active]));
  };

  const rows = (
    <ul id={listId} role="listbox" aria-label={c.placeSearch}>
      {onLocate && query.length < 2 && (
        <li>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onLocate();
              closeAll();
            }}
            className="flex min-h-[56px] w-full items-center gap-3 px-4 text-start hover:bg-ink/4"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#DCE8F4] text-[18px] text-[#2C4F73]">
              <TbCurrentLocation aria-hidden />
            </span>
            <span className="text-[16px] font-semibold text-ink">{c.useLocation}</span>
          </button>
        </li>
      )}
      {results === null && query.length < 2 && recent.length > 0 && (
        <li aria-hidden className="px-4 pb-1 pt-3 text-[13px] font-semibold text-ink/50">
          {c.recentPlaces}
        </li>
      )}
      {results !== null && results.length === 0 && !loading && (
        <li className="px-4 py-5 text-[15px] leading-snug text-ink/60">{c.noPlaces}</li>
      )}
      {list.map((p, i) => {
        const Icon = results === null ? TbClock : KIND_ICON[p.kind ?? "poi"];
        return (
          <li key={`${p.lat},${p.lon},${i}`} role="option" aria-selected={i === active}>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(p)}
              className={`flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-start ${i === active ? "bg-peel/25" : "hover:bg-ink/4"}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-[17px] text-ink/60">
                <Icon aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] text-ink" dir="auto">
                  <Highlight name={p.name} q={results === null ? "" : query} />
                </span>
                {p.detail && (
                  <span className="block truncate text-[13px] text-ink/55" dir="auto">
                    {p.detail}
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  // Phone: a full-screen search
  // In a portal, so a parent with its own stacking (an animated card, the tab bar) can't cover it
  if (sheet)
    return createPortal(
      <>
      <div aria-hidden className="fixed inset-0 z-[99] hidden bg-ink/30 md:block" onClick={closeAll} />
      <div
        className="fixed inset-0 z-[100] flex flex-col bg-paper md:inset-x-auto md:bottom-auto md:left-1/2 md:top-20 md:h-[min(70vh,560px)] md:w-[560px] md:-translate-x-1/2 md:overflow-hidden md:rounded-[24px] md:shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={c.placeSearch}
      >
        <div className="flex items-center gap-2 border-b border-ink/[0.08] px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
          <button type="button" onClick={closeAll} aria-label={c.back} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[22px] text-ink/70 hover:bg-ink/6">
            <TbArrowRight aria-hidden className="ltr:rotate-180" />
          </button>
          <div className="relative min-w-0 flex-1">
            <input
              ref={sheetInput}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={keys}
              placeholder={c.placeSearch}
              aria-label={c.placeSearch}
              role="combobox"
              aria-expanded={list.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              enterKeyHint="search"
              autoComplete="off"
              className="h-12 w-full rounded-2xl bg-ink/[0.06] pe-11 ps-4 text-[17px] text-ink outline-hidden focus:ring-2 focus:ring-copper/40"
            />
            <span className="absolute inset-y-0 end-1 grid w-10 place-items-center">
              {loading ? (
                <TbLoader2 aria-hidden className="animate-spin text-[18px] text-ink/45" />
              ) : text ? (
                <button type="button" onClick={() => (setText(""), sheetInput.current?.focus())} aria-label={c.clearSearch} className="grid h-9 w-9 place-items-center rounded-full text-[18px] text-ink/50">
                  <TbX aria-hidden />
                </button>
              ) : null}
            </span>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">{rows}</div>
      </div>
      </>,
      document.body,
    );

  return (
    <div ref={wrap} className="relative min-w-0 basis-full sm:basis-0 sm:flex-1">
      <TbSearch className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-ink/45" aria-hidden />
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={(e) => {
          if (narrow()) {
            e.target.blur();
            setText("");
            setSheet(true);
            setOpen(true);
            return;
          }
          e.target.select();
          setOpen(true);
        }}
        onKeyDown={keys}
        placeholder={c.placeSearch}
        aria-label={c.placeSearch}
        role="combobox"
        aria-expanded={open && list.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        className="h-11 w-full rounded-xl border border-ink/15 bg-card pe-9 ps-9 text-[16px] font-medium text-ink outline-hidden transition focus:border-copper focus:ring-2 focus:ring-copper/25"
      />
      {loading && <TbLoader2 aria-hidden className="absolute inset-e-3 top-1/2 -translate-y-1/2 animate-spin text-ink/45" />}
      {open && (list.length > 0 || results !== null || onLocate) && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-[min(60vh,380px)] overflow-y-auto overscroll-contain rounded-xl border border-ink/10 bg-card shadow-lg">
          {rows}
        </div>
      )}
    </div>
  );
};

import { useState } from "react";
import { TbCheck, TbLoader2, TbSend } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import { Lang } from "../lib/plan";
import { OnionMark } from "./OnionMark";

type State = "idle" | "sending" | "sent" | "error" | "too_many";

/** A 1–5 onion rating plus a comment, stored server-side for feature requests and fixes */
export const Feedback = ({ c, lang, context }: { c: Copy; lang: Lang; context: "outfit" | "how" }) => {
  const [rating, setRating] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<State>("idle");

  const send = async () => {
    setState("sending");
    try {
      const r = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, message, context, lang, website }),
      });
      setState(r.ok ? "sent" : r.status === 429 ? "too_many" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <section className="mb-14 flex items-center gap-3 rounded-[24px] bg-[#EADFCB] px-6 py-6 text-[18px] font-medium text-ink" role="status">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-sprout text-card">
          <TbCheck aria-hidden />
        </span>
        {c.fbThanks}
      </section>
    );
  }

  const shown = hover ?? rating ?? 0;

  return (
    <section className="mb-14 rounded-[24px] bg-[#EADFCB] px-6 py-6 sm:px-8" aria-labelledby={`fb-${context}`}>
      <h2 id={`fb-${context}`} className="text-[1.5rem] font-bold tracking-tight text-ink">
        {c.fbTitle[context]}
      </h2>
      <p className="mt-1 text-[16px] text-ink/70">{c.fbHint[context]}</p>

      <div role="radiogroup" aria-label={c.fbRate} className="mt-4 flex gap-1" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={c.fbStars(n)}
            onClick={() => setRating(rating === n ? null : n)}
            onMouseEnter={() => setHover(n)}
            className="rounded-full p-1 transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper"
          >
            <OnionMark
              size={38}
              className={`transition duration-200 ${n <= shown ? "scale-110 opacity-100" : "opacity-30 grayscale"}`}
            />
          </button>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="sr-only">{c.fbPlaceholder}</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder={c.fbPlaceholder}
          className="w-full resize-y rounded-2xl border border-ink/15 bg-card px-4 py-3 text-[16px] text-ink outline-hidden transition focus:border-copper focus:ring-2 focus:ring-copper/25"
        />
      </label>
      {/* Left empty by people; bots fill it in */}
      <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[48ch] text-[14px] text-ink/60">{c.fbPrivacy}</p>
        <button
          type="button"
          onClick={send}
          disabled={state === "sending" || (rating == null && !message.trim())}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-ink px-5 text-[16px] font-medium text-paper transition hover:bg-ink/90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-40"
        >
          {state === "sending" ? <TbLoader2 className="animate-spin" aria-hidden /> : <TbSend className="rtl:-scale-x-100" aria-hidden />}
          {state === "sending" ? c.fbSending : c.fbSend}
        </button>
      </div>
      {(state === "error" || state === "too_many") && (
        <p role="alert" className="mt-3 text-[15px] text-redonion">
          {state === "error" ? c.fbError : c.fbTooMany}
        </p>
      )}
    </section>
  );
};

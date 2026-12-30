import { useState } from "react";
import { TbShare2 } from "react-icons/tb";
import { Copy } from "../lib/i18n";
import type { ShareCard } from "../lib/shareCard";

const URL_ = "https://onion.tomerchermesh.com";

/**
 * Shares a picture of today's forecast and outfit where you are, with a link to the app. On a
 * phone it opens the share sheet; where pictures can't be shared it saves the picture and copies
 * the link. Safari can drop the tap's permission while the picture is drawn, so then a second tap
 * shares the picture that's already made.
 */
export const ShareButton = ({ card, c }: { card: () => ShareCard | null; c: Copy }) => {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<File | null>(null);
  const [note, setNote] = useState("");

  const text = (place: string) => `${c.shareText(place)} ${URL_}`;

  const send = async (file: File, place: string) => {
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: text(place) });
      } else if (navigator.share) {
        await navigator.share({ text: c.shareText(place), url: URL_ });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
        await navigator.clipboard?.writeText(URL_).catch(() => {});
        setNote(c.shareSaved);
        setTimeout(() => setNote(""), 4000);
      }
      setReady(null);
    } catch (e) {
      const name = (e as Error)?.name;
      if (name === "NotAllowedError") setReady(file);
      // AbortError: they closed the share sheet
    }
  };

  const go = async () => {
    const data = card();
    if (!data || busy) return;
    if (ready) return send(ready, data.place);
    setBusy(true);
    try {
      const { drawShareCard } = await import("../lib/shareCard");
      const blob = await drawShareCard(data);
      if (blob) await send(new File([blob], "onion.png", { type: "image/png" }), data.place);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="relative">
      <button
        type="button"
        onClick={go}
        aria-busy={busy || undefined}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium transition focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-copper ${
          ready ? "bg-ink text-paper" : "bg-ink/6 text-ink/80 hover:bg-ink/10"
        }`}
      >
        <TbShare2 aria-hidden className={`text-[19px] ${busy ? "animate-pulse" : ""}`} />
        {ready ? c.shareReady : c.share}
      </button>
      {note && (
        <span role="status" className="absolute end-0 top-full z-20 mt-2 whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-[13px] text-paper shadow-lg">
          {note}
        </span>
      )}
    </span>
  );
};

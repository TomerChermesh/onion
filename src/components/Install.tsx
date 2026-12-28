import { useEffect, useState } from "react";
import { TbDeviceMobileDown, TbDotsVertical, TbShare2, TbSquarePlus, TbX } from "react-icons/tb";
import { Copy } from "../lib/i18n";

/** Chrome and Edge on Android hand this over before they would show their own install prompt */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "onion:install-dismissed";

const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

// iPhone and iPad (iPadOS reports itself as a Mac with touch)
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

/** How this browser can add Onion to the home screen, if at all */
export const useInstall = () => {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  if (isStandalone()) return { mode: "installed" as const };
  if (deferred) {
    const prompt = deferred;
    return {
      mode: "prompt" as const,
      install: async () => {
        await prompt.prompt();
        await prompt.userChoice.catch(() => undefined);
        deferred = null;
        listeners.forEach((l) => l());
      },
    };
  }
  if (isIos()) return { mode: "ios" as const };
  // Android browsers that didn't offer a prompt still have it in their menu
  if (/android/i.test(navigator.userAgent)) return { mode: "android" as const };
  return { mode: "desktop" as const };
};

/** The iPhone steps: Safari has no install button a page can press */
export const IosSteps = ({ c, onClose, android }: { c: Copy; onClose: () => void; android?: boolean }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={onClose}>
    <div className="w-full max-w-md rounded-[28px] bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-4">
        <h2 id="install-title" className="text-[1.35rem] font-bold leading-tight text-ink">
          {c.installTitle}
        </h2>
        <button type="button" onClick={onClose} aria-label={c.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink/60 hover:bg-ink/[0.06]">
          <TbX aria-hidden />
        </button>
      </div>
      <ol className="mt-4 space-y-3 text-[17px] text-ink">
        <li className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink/[0.06] text-[22px] text-[#2F6FD6]">
            {android ? <TbDotsVertical aria-hidden /> : <TbShare2 aria-hidden />}
          </span>
          {android ? c.androidStep1 : c.iosStep1}
        </li>
        <li className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink/[0.06] text-[22px]">
            <TbSquarePlus aria-hidden />
          </span>
          {android ? c.androidStep2 : c.iosStep2}
        </li>
      </ol>
      <p className="mt-4 text-[14px] leading-snug text-ink/60">{android ? c.androidNote : c.iosSafariNote}</p>
    </div>
  </div>
);

/** A small card offering to put Onion on the home screen. Hidden once installed, dismissed, or where it can't work. */
export const InstallCard = ({ c }: { c: Copy }) => {
  const install = useInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [steps, setSteps] = useState(false);

  // The card is for phones; on a computer the Settings row explains it instead
  if (dismissed || install.mode === "installed" || install.mode === "desktop") return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Storage blocked: it just comes back next visit
    }
  };

  const cta = () => (install.mode === "prompt" ? install.install() : setSteps(true));
  const android = install.mode === "android";
  const ctaClass =
    "min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-[15px] font-medium text-paper hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper";

  return (
    <section className="mb-6 rounded-[24px] bg-[#EADFCB] px-5 py-4 sm:px-6">
      <div className="flex items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-card text-[22px] text-redonion">
          <TbDeviceMobileDown aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[17px] font-semibold text-ink">{c.installTitle}</div>
          <p className="text-[15px] leading-snug text-ink/65">{c.installBody}</p>
        </div>
        <button type="button" onClick={cta} className={`hidden shrink-0 sm:inline-flex ${ctaClass}`}>
          {c.installCta}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={c.installLater}
          className="grid h-9 w-9 shrink-0 place-items-center self-start rounded-full text-ink/50 hover:bg-ink/[0.06] hover:text-ink sm:self-center"
        >
          <TbX aria-hidden />
        </button>
      </div>
      {/* On phones the button gets its own row, so the text isn't squeezed */}
      <button type="button" onClick={cta} className={`mt-3 flex w-full sm:hidden ${ctaClass}`}>
        {c.installCta}
      </button>
      {steps && <IosSteps c={c} android={android} onClose={() => setSteps(false)} />}
    </section>
  );
};

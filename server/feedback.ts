import { Env } from "./env";

const MAX_MESSAGE = 1000;
const PER_DAY = 10;
const CONTEXTS = ["outfit", "how"];

const sha256 = async (text: string) => {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
};

export const handleFeedback = async (request: Request, body: unknown, env: Env): Promise<Response> => {
  const b = (body ?? {}) as { rating?: unknown; message?: unknown; context?: unknown; lang?: unknown; website?: unknown };

  // Bots fill the hidden "website" field; pretend it worked
  if (typeof b.website === "string" && b.website.trim()) return Response.json({ ok: true });

  const rating = typeof b.rating === "number" && Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 5 ? b.rating : null;
  const message = typeof b.message === "string" ? b.message.trim().slice(0, MAX_MESSAGE) : "";
  const context = typeof b.context === "string" && CONTEXTS.includes(b.context) ? b.context : "outfit";
  const lang = b.lang === "he" ? "he" : "en";
  if (rating == null && !message) return Response.json({ error: "empty" }, { status: 400 });

  if (env.ONION_MOCK && !env.FEEDBACK_DB) {
    console.log("feedback (dev):", { rating, message, context, lang });
    return Response.json({ ok: true });
  }
  if (!env.FEEDBACK_DB) return Response.json({ error: "unavailable" }, { status: 503 });

  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const sender = await sha256(`${ip}|${day}|${env.FEEDBACK_SALT ?? "onion"}`);

  const recent = await env.FEEDBACK_DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE sender = ? AND created_at >= datetime('now', '-1 day')")
    .bind(sender)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= PER_DAY) return Response.json({ error: "too_many" }, { status: 429 });

  await env.FEEDBACK_DB.prepare("INSERT INTO feedback (rating, message, context, lang, sender) VALUES (?, ?, ?, ?, ?)")
    .bind(rating, message || null, context, lang, sender)
    .run();
  // The copy in D1 is the record; the email is a heads-up, so a failed send doesn't fail the feedback
  await notify(env, { rating, message, context, lang }).catch((error) => console.error("feedback email failed:", error));
  return Response.json({ ok: true });
};

/** Email each piece of feedback through Cloudflare Email Sending, when it's set up */
const notify = async (env: Env, f: { rating: number | null; message: string; context: string; lang: string }) => {
  if (!env.EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID || !env.FEEDBACK_TO || !env.FEEDBACK_FROM) return;
  const stars = f.rating ? `${"★".repeat(f.rating)}${"☆".repeat(5 - f.rating)}` : "no rating";
  const text = [`Rating: ${stars}`, `Where: ${f.context} · ${f.lang}`, "", f.message || "(no comment)"].join("\n");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.EMAIL_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.FEEDBACK_FROM,
      to: env.FEEDBACK_TO,
      subject: `Onion feedback: ${stars}`,
      text,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
};

import { AppConfig } from "../shared/types";
import { Env } from "./env";
import { enabledSources, handleForecast } from "./forecast";
import { handleFeedback } from "./feedback";
import { handleReminderDelete, handleReminderSave, handleReminderTest, handleReminderTick, pushEnabled } from "./reminder";
import { handleGeocode, handleReverse } from "./geocode";

const readJson = async (request: Request): Promise<unknown> => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

/** Handles every /api/* request, both in Cloudflare Pages Functions and in the Vite dev server. */
export const handleApi = async (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname}`;

  // Browsers send Origin on cross-site requests: keep other sites from spending our provider quota
  const origin = request.headers.get("Origin");
  const sameSite = (() => {
    try {
      return new URL(origin ?? "").host === url.host;
    } catch {
      return false;
    }
  })();
  if (origin && !sameSite) {
    return Response.json({ error: "forbidden_origin" }, { status: 403 });
  }

  if (request.method !== "GET" && !request.headers.get("Content-Type")?.startsWith("application/json")) {
    return Response.json({ error: "json_required" }, { status: 415 });
  }

  try {
    switch (route) {
      case "GET /api/config": {
        const config: AppConfig = {
          googleClientId: env.GOOGLE_CLIENT_ID || null,
          sources: enabledSources(env),
          feedback: !!env.FEEDBACK_DB || !!env.ONION_MOCK,
          push: pushEnabled(env) ?? (env.ONION_MOCK ? "mock" : null),
        };
        return Response.json(config);
      }
      case "POST /api/forecast":
        return await handleForecast(await readJson(request), env);
      case "POST /api/feedback":
        return await handleFeedback(request, await readJson(request), env);
      case "POST /api/reminder":
        return await handleReminderSave(await readJson(request), env);
      case "POST /api/reminder/delete":
        return await handleReminderDelete(await readJson(request), env);
      case "POST /api/reminder/test":
        return await handleReminderTest(await readJson(request), env);
      case "POST /api/reminder/tick":
        return await handleReminderTick(request, env);
      case "GET /api/geocode":
        return await handleGeocode(url, env);
      case "GET /api/reverse":
        return await handleReverse(url, env);
      default:
        return Response.json({ error: "not_found" }, { status: 404 });
    }
  } catch (error) {
    console.error(`API error on ${route}:`, error);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
};

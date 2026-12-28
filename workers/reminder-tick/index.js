// Cron Worker for Onion's morning reminders. Pages Functions can't run on a schedule, so this tiny
// Worker calls the app every five minutes and the app sends whoever is due.
// Secrets: TICK_KEY (the same value as the Pages project's TICK_KEY). Cron: */5 * * * *

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      fetch(`${env.APP_URL || "https://onion.tomerchermesh.com"}/api/reminder/tick`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Tick-Key": env.TICK_KEY },
        body: "{}",
      }).then(async (r) => console.log("tick", r.status, await r.text())),
    );
  },
};

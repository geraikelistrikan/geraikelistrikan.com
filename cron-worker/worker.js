/* Standalone Cloudflare Worker that runs the app's cron jobs on a schedule.
   Cloudflare Cron Triggers invoke scheduled(); we map each cron pattern to the
   corresponding HTTP endpoint (guarded by CRON_SECRET) on the main app.
   Deploy separately: cd cron-worker && npx wrangler deploy
   Set the secret: npx wrangler secret put CRON_SECRET  (same value as the app). */

const ROUTES = {
  "0 */6 * * *": "/api/cron/price-alerts", // price-drop emails, every 6h
  "0 9 * * *": "/api/cron/price-check", // stale-price report, daily
  "0 3 * * 1": "/api/cron/link-check", // broken affiliate links, weekly (Mon)
};

export default {
  async scheduled(event, env, ctx) {
    const path = ROUTES[event.cron];
    if (!path || !env.APP_URL || !env.CRON_SECRET) return;
    const url = `${env.APP_URL}${path}?key=${encodeURIComponent(env.CRON_SECRET)}`;
    ctx.waitUntil(
      fetch(url, { headers: { "user-agent": "geraikelistrikan-cron" } }).catch(() => {}),
    );
  },
};

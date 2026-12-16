// Called every 5 minutes by pg_cron (see docs/REMINDERS.md). Asks the database
// which devices are due a reminder and pings each one. The pushes carry no
// content: the service worker (public/sw.js) supplies the text, so no habit
// data ever reaches Google, Apple or Mozilla.
import { createVapidSigner } from "./vapid.ts";

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

const cronSecret = requireEnv("CRON_SECRET");
const restUrl = `${requireEnv("SUPABASE_URL")}/rest/v1`;
const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const dbHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
const authorizationFor = await createVapidSigner(
  requireEnv("VAPID_PUBLIC_KEY"),
  requireEnv("VAPID_PRIVATE_KEY"),
  requireEnv("VAPID_SUBJECT"),
);

interface Device {
  user_id: string;
  endpoint: string;
}

async function notify({ user_id, endpoint }: Device): Promise<"sent" | "expired" | "failed"> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: await authorizationFor(endpoint), TTL: "3600", Urgency: "normal" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  await response.body?.cancel();
  if (response.ok) return "sent";
  if (response.status !== 404 && response.status !== 410) return "failed";

  // The browser unsubscribed or was uninstalled.
  const query = new URLSearchParams({ user_id: `eq.${user_id}`, endpoint: `eq.${endpoint}` });
  await fetch(`${restUrl}/push_subscriptions?${query}`, { method: "DELETE", headers: dbHeaders });
  return "expired";
}

Deno.serve(async (request) => {
  if (request.headers.get("x-cron-secret") !== cronSecret) return new Response("Forbidden", { status: 403 });

  const response = await fetch(`${restUrl}/rpc/claim_due_reminders`, {
    method: "POST",
    headers: dbHeaders,
    body: "{}",
  });
  if (!response.ok) {
    console.error("claim_due_reminders failed:", response.status, await response.text());
    return new Response("Database error", { status: 500 });
  }

  const devices: Device[] = await response.json();
  const summary = { sent: 0, expired: 0, failed: 0 };
  for (let i = 0; i < devices.length; i += 50) {
    const results = await Promise.allSettled(devices.slice(i, i + 50).map(notify));
    for (const result of results) summary[result.status === "fulfilled" ? result.value : "failed"] += 1;
  }
  return Response.json(summary);
});

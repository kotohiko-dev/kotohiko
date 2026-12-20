import { ROUTES } from "./landing.ts";

export type NotifyEnv = Env &
  Partial<{
    RESEND_API_KEY: string;
    NOTIFY_FROM: string;
    TURNSTILE_SITE_KEY: string;
    TURNSTILE_SECRET: string;
  }>;

export async function passesTurnstile(
  env: NotifyEnv,
  token: string,
  ip: string | undefined,
  hostname: string,
  action = "notify",
): Promise<boolean> {
  if (!env.TURNSTILE_SITE_KEY) return true;
  if (!env.TURNSTILE_SECRET || !token || token.length > 2048) return false;
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET,
          response: token,
          ...(ip ? { remoteip: ip } : {}),
        }),
      },
    );
    if (!res.ok) return false;
    const result = await res.json<{
      success: boolean;
      action?: string;
      hostname?: string;
    }>();
    return (
      result.success && result.action === action && result.hostname === hostname
    );
  } catch (error) {
    console.error("turnstile", error);
    return false;
  }
}

const LIVE = "created_at > datetime('now', '-7 days')";

export async function signUp(
  env: NotifyEnv,
  email: string,
  routes: string[],
  origin: string,
): Promise<boolean> {
  const db = env.DB;
  const token = crypto.randomUUID();
  const results = await db.batch<{ route: string }>([
    db
      .prepare(
        `DELETE FROM interest WHERE email = ?1 AND confirmed_at IS NULL AND NOT (${LIVE})`,
      )
      .bind(email),
    ...routes.map((route) =>
      db
        .prepare(
          "INSERT OR IGNORE INTO interest (email, route) VALUES (?1, ?2)",
        )
        .bind(email, route),
    ),
    db
      .prepare(
        "UPDATE interest SET token = ?1 WHERE email = ?2 AND confirmed_at IS NULL AND token IS NULL AND NOT EXISTS (SELECT 1 FROM interest WHERE email = ?2 AND sent_at > datetime('now', '-1 day'))",
      )
      .bind(token, email),
    db
      .prepare(
        "UPDATE interest SET sent_at = CURRENT_TIMESTAMP WHERE token = ?1 RETURNING route",
      )
      .bind(token),
  ]);
  const claimed = results.at(-1)?.results.map((row) => row.route) ?? [];
  if (claimed.length === 0) return true;
  const link = `${origin}/notify/confirm?token=${token}`;
  if (await sendConfirmation(env, email, claimed, link, token)) return true;
  await db
    .prepare(
      "UPDATE interest SET token = NULL, sent_at = NULL WHERE token = ?1",
    )
    .bind(token)
    .run();
  return false;
}

const labels = (routes: string[]) =>
  routes.map((route) => `- ${ROUTES[route] ?? route}`);

async function sendConfirmation(
  env: NotifyEnv,
  to: string,
  routes: string[],
  link: string,
  token: string,
): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.NOTIFY_FROM) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `confirm-${token}`,
      },
      body: JSON.stringify({
        from: `Kotohiko <${env.NOTIFY_FROM}>`,
        to,
        subject: "Confirm your email for Kotohiko",
        text: [
          "Someone, hopefully you, asked Kotohiko to email this address once when one of these routes opens:",
          ...labels(routes),
          "",
          `To confirm, open this link: ${link}`,
          "",
          "If it wasn't you, ignore this email. We delete an address that is not confirmed 7 days after it was left on the form, and the link stops working then.",
        ].join("\n"),
      }),
    });
    if (!res.ok) console.error("resend", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("resend", error);
    return false;
  }
}

export async function pendingRoutes(env: Env, token: string) {
  const { results } = await env.DB.prepare(
    `SELECT route FROM interest WHERE token = ?1 AND confirmed_at IS NULL AND ${LIVE} ORDER BY route`,
  )
    .bind(token)
    .all<{ route: string }>();
  return results.map((row) => ROUTES[row.route] ?? row.route);
}

export async function confirm(env: Env, token: string): Promise<boolean> {
  const { meta } = await env.DB.prepare(
    `UPDATE interest SET confirmed_at = CURRENT_TIMESTAMP, token = NULL WHERE token = ?1 AND confirmed_at IS NULL AND ${LIVE}`,
  )
    .bind(token)
    .run();
  return meta.changes > 0;
}

export async function dropUnconfirmed(env: Env) {
  await env.DB.prepare(
    `DELETE FROM interest WHERE confirmed_at IS NULL AND NOT (${LIVE})`,
  ).run();
}

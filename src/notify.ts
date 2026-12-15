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
): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token || token.length > 2048) return false;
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
    result.success && result.action === "notify" && result.hostname === hostname
  );
}

export type Signup = "sent" | "waiting" | "confirmed" | "failed";

export async function signUp(
  env: NotifyEnv,
  email: string,
  routes: string[],
  origin: string,
): Promise<Signup> {
  const db = env.DB;
  await db.batch(
    routes.map((route) =>
      db
        .prepare(
          "INSERT OR IGNORE INTO interest (email, route) VALUES (?1, ?2)",
        )
        .bind(email, route),
    ),
  );
  const pending = await db
    .prepare(
      "SELECT max(sent_at > datetime('now', '-1 day')) AS recent, count(*) AS n FROM interest WHERE email = ?1 AND confirmed_at IS NULL",
    )
    .bind(email)
    .first<{ recent: number | null; n: number }>();
  if (!pending?.n) return "confirmed";
  if (pending.recent) {
    await db
      .prepare(
        "UPDATE interest SET token = (SELECT token FROM interest WHERE email = ?1 AND confirmed_at IS NULL AND token IS NOT NULL ORDER BY sent_at DESC LIMIT 1), sent_at = CURRENT_TIMESTAMP WHERE email = ?1 AND confirmed_at IS NULL AND token IS NULL",
      )
      .bind(email)
      .run();
    return "waiting";
  }
  const token = crypto.randomUUID();
  await db
    .prepare(
      "UPDATE interest SET token = ?1, sent_at = CURRENT_TIMESTAMP WHERE email = ?2 AND confirmed_at IS NULL",
    )
    .bind(token, email)
    .run();
  if (
    await sendConfirmation(
      env,
      email,
      `${origin}/notify/confirm?token=${token}`,
      token,
    )
  ) {
    return "sent";
  }
  await db
    .prepare("UPDATE interest SET sent_at = NULL WHERE token = ?1")
    .bind(token)
    .run();
  return "failed";
}

async function sendConfirmation(
  env: NotifyEnv,
  to: string,
  link: string,
  token: string,
): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.NOTIFY_FROM) return false;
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
        "Someone, hopefully you, asked Kotohiko to email this address once when a new route opens.",
        "",
        `To confirm, open this link within 7 days: ${link}`,
        "",
        "If it wasn't you, ignore this email. We delete unconfirmed addresses after 7 days.",
      ].join("\n"),
    }),
  });
  if (!res.ok) console.error("resend", res.status, await res.text());
  return res.ok;
}

export async function confirm(env: Env, token: string): Promise<boolean> {
  const { meta } = await env.DB.prepare(
    "UPDATE interest SET confirmed_at = CURRENT_TIMESTAMP, token = NULL WHERE token = ?1 AND confirmed_at IS NULL AND sent_at > datetime('now', '-7 days')",
  )
    .bind(token)
    .run();
  return meta.changes > 0;
}

export async function dropUnconfirmed(env: Env) {
  await env.DB.prepare(
    "DELETE FROM interest WHERE confirmed_at IS NULL AND coalesce(sent_at, created_at) < datetime('now', '-7 days')",
  ).run();
}

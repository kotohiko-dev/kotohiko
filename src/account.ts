import { createSession } from "./bluesky.ts";
import { encrypt } from "./crypto.ts";
import { fetchProfile } from "./socialdata.ts";
import { xIdAt } from "./xid.ts";

export type Status = "pending_x" | "active" | "waitlist" | "paused";

export type Account = {
  id: number;
  bsky_handle: string;
  x_username: string | null;
  status: Status;
};

const HOLDING_A_SPOT = "status IN ('active', 'paused')";

export async function signIn(
  env: Env,
  handle: string,
  password: string,
): Promise<number> {
  const identifier = handle.replace(/^@/, "");
  const session = await createSession(identifier, password);
  const id = await env.DB.prepare(
    "INSERT INTO users (bsky_did, bsky_handle, app_password_enc) VALUES (?1, ?2, ?3) ON CONFLICT (bsky_did) DO UPDATE SET bsky_handle = ?2, app_password_enc = ?3 RETURNING id",
  )
    .bind(
      session.did,
      session.handle ?? identifier,
      await encrypt(env.ENCRYPTION_KEY, password),
    )
    .first<number>("id");
  if (id === null) throw new Error("could not save the user");
  return id;
}

export function findAccount(env: Env, id: number): Promise<Account | null> {
  return env.DB.prepare(
    "SELECT id, bsky_handle, x_username, status FROM users WHERE id = ?1",
  )
    .bind(id)
    .first<Account>();
}

export async function verificationCode(env: Env, id: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`x-verify:${id}`),
  );
  const hex = [...new Uint8Array(mac).slice(0, 5)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `kotohiko-${hex}`;
}

export type VerifyResult =
  | "active"
  | "waitlist"
  | "invalid_username"
  | "not_found"
  | "protected"
  | "code_missing"
  | "taken";

async function hasRoom(env: Env): Promise<boolean> {
  const held = await env.DB.prepare(
    `SELECT count(*) AS n FROM users WHERE ${HOLDING_A_SPOT}`,
  ).first<number>("n");
  return (held ?? 0) < env.BETA_LIMIT;
}

export async function verifyX(
  env: Env,
  id: number,
  input: string,
  now: number,
): Promise<VerifyResult> {
  const username = input.trim().replace(/^@/, "");
  if (!/^\w{1,15}$/.test(username)) return "invalid_username";
  const profile = await fetchProfile(env, username);
  if (!profile) return "not_found";
  if (profile.protected) return "protected";
  if (!profile.description?.includes(await verificationCode(env, id))) {
    return "code_missing";
  }
  const owner = await env.DB.prepare(
    "SELECT id FROM users WHERE x_user_id = ?1",
  )
    .bind(profile.id_str)
    .first<number>("id");
  if (owner !== null && owner !== id) return "taken";
  const status = (await hasRoom(env)) ? "active" : "waitlist";
  await env.DB.prepare(
    "UPDATE users SET x_user_id = ?2, x_username = ?3, status = ?4, last_id = ?5 WHERE id = ?1 AND status = 'pending_x'",
  )
    .bind(
      id,
      profile.id_str,
      profile.screen_name,
      status,
      status === "active" ? xIdAt(now) : null,
    )
    .run();
  return status;
}

export async function promoteWaitlist(env: Env, now: number): Promise<void> {
  await env.DB.prepare(
    `UPDATE users SET status = 'active', last_id = ?1 WHERE id IN (SELECT id FROM users WHERE status = 'waitlist' ORDER BY id LIMIT max(0, ?2 - (SELECT count(*) FROM users WHERE ${HOLDING_A_SPOT})))`,
  )
    .bind(xIdAt(now), env.BETA_LIMIT)
    .run();
}

export async function waitlistPosition(env: Env, id: number): Promise<number> {
  return (
    (await env.DB.prepare(
      "SELECT count(*) AS n FROM users WHERE status = 'waitlist' AND id <= ?1",
    )
      .bind(id)
      .first<number>("n")) ?? 0
  );
}

export function forwardedCount(env: Env, id: number): Promise<number | null> {
  return env.DB.prepare("SELECT count(*) AS n FROM posts WHERE user_id = ?1")
    .bind(id)
    .first<number>("n");
}

export async function pause(env: Env, id: number): Promise<void> {
  await env.DB.prepare(
    "UPDATE users SET status = 'paused' WHERE id = ?1 AND status = 'active'",
  )
    .bind(id)
    .run();
}

export async function resume(env: Env, id: number, now: number): Promise<void> {
  await env.DB.prepare(
    "UPDATE users SET status = 'active', last_id = ?2 WHERE id = ?1 AND status = 'paused'",
  )
    .bind(id, xIdAt(now))
    .run();
}

export async function deleteAccount(env: Env, id: number): Promise<void> {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM posts WHERE user_id = ?1").bind(id),
    env.DB.prepare("DELETE FROM users WHERE id = ?1").bind(id),
  ]);
}

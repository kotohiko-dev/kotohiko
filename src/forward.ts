import {
  createPost,
  createSession,
  type Embed,
  type Ref,
  type Reply,
  type Session,
} from "./bluesky.ts";
import { linkCard } from "./card.ts";
import { decrypt } from "./crypto.ts";
import { uploadImages } from "./media.ts";
import { isTarget, type Tweet, toPost } from "./text.ts";
import { findVideo, uploadVideo } from "./video.ts";

const MAX_ATTEMPTS = 3;

type User = {
  id: number;
  x_user_id: string;
  bsky_handle: string;
  app_password_enc: string;
  last_id: string;
};

function saveLastId(env: Env, user: User, id: string): D1PreparedStatement {
  return env.DB.prepare(
    "UPDATE users SET last_id = ?2 WHERE id = ?1 AND CAST(last_id AS INTEGER) <= CAST(?2 AS INTEGER)",
  ).bind(user.id, id);
}

async function embedFor(
  session: Session,
  tweet: Tweet,
): Promise<Embed | "unavailable" | undefined> {
  const video = findVideo(tweet);
  if (video) return (await uploadVideo(session, tweet, video)) ?? "unavailable";
  const images = await uploadImages(session, tweet);
  if (images.length > 0) return { $type: "app.bsky.embed.images", images };
  const link = tweet.entities?.urls?.[0]?.expanded_url;
  const card = link ? await linkCard(session, link) : undefined;
  return card
    ? { $type: "app.bsky.embed.external", external: card }
    : undefined;
}

type Row = {
  bsky_uri: string;
  bsky_cid: string;
  root_uri: string | null;
  root_cid: string | null;
};

async function replyFor(
  env: Env,
  user: User,
  tweet: Tweet,
): Promise<Reply | null | undefined> {
  const parentId = tweet.in_reply_to_status_id_str;
  if (!parentId) return undefined;
  const parent = await env.DB.prepare(
    "SELECT bsky_uri, bsky_cid, root_uri, root_cid FROM posts WHERE x_id = ?1 AND user_id = ?2",
  )
    .bind(parentId, user.id)
    .first<Row>();
  if (!parent) return null;
  return {
    root: {
      uri: parent.root_uri ?? parent.bsky_uri,
      cid: parent.root_cid ?? parent.bsky_cid,
    },
    parent: { uri: parent.bsky_uri, cid: parent.bsky_cid },
  };
}

async function shouldGiveUp(
  env: Env,
  user: User,
  id: string,
): Promise<boolean> {
  const saved = await env.DB.prepare("SELECT failure FROM users WHERE id = ?1")
    .bind(user.id)
    .first<string | null>("failure");
  const last: { id: string; count: number } | null = saved
    ? JSON.parse(saved)
    : null;
  const count = last?.id === id ? last.count + 1 : 1;
  const failure = count >= MAX_ATTEMPTS ? null : JSON.stringify({ id, count });
  await env.DB.prepare("UPDATE users SET failure = ?2 WHERE id = ?1")
    .bind(user.id, failure)
    .run();
  return failure === null;
}

export async function forwardUser(
  env: Env,
  userId: number,
  tweets: Tweet[],
): Promise<void> {
  const user = await env.DB.prepare(
    "SELECT id, x_user_id, bsky_handle, app_password_enc, last_id FROM users WHERE id = ?1 AND status = 'active' AND x_user_id IS NOT NULL AND last_id IS NOT NULL",
  )
    .bind(userId)
    .first<User>();
  if (!user) return;
  const after = BigInt(user.last_id);
  const fresh = tweets.filter((tweet) => BigInt(tweet.id_str) > after);

  try {
    await forwardTweets(env, user, fresh);
  } catch (error) {
    if (!isSubrequestLimit(error)) throw error;
    console.warn("reached the subrequest limit, continuing next run", error);
  }
}

function isSubrequestLimit(error: unknown): boolean {
  return error instanceof Error && /too many subrequests/i.test(error.message);
}

async function forwardTweets(
  env: Env,
  user: User,
  tweets: Tweet[],
): Promise<void> {
  let session: Session | undefined;
  for (const tweet of tweets) {
    const posted = await env.DB.prepare("SELECT 1 FROM posts WHERE x_id = ?1")
      .bind(tweet.id_str)
      .first();
    const reply = await replyFor(env, user, tweet);
    if (!isTarget(tweet, user.x_user_id) || posted || reply === null) {
      await saveLastId(env, user, tweet.id_str).run();
      continue;
    }
    session ??= await createSession(
      user.bsky_handle,
      await decrypt(env.ENCRYPTION_KEY, user.app_password_enc),
    );
    let created: Ref;
    try {
      const embed = await embedFor(session, tweet);
      created = await createPost(
        session,
        toPost(tweet, { linkToSource: embed === "unavailable" }),
        embed === "unavailable" ? undefined : embed,
        reply,
      );
    } catch (error) {
      if (isSubrequestLimit(error)) throw error;
      if (!(await shouldGiveUp(env, user, tweet.id_str))) throw error;
      console.error(
        `skipped ${tweet.id_str} after ${MAX_ATTEMPTS} failed attempts`,
        error,
      );
      await saveLastId(env, user, tweet.id_str).run();
      continue;
    }
    const { uri, cid } = created;
    const root = reply?.root ?? { uri, cid };
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO posts (x_id, bsky_uri, bsky_cid, root_uri, root_cid, user_id) SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?6)",
      ).bind(tweet.id_str, uri, cid, root.uri, root.cid, user.id),
      saveLastId(env, user, tweet.id_str),
    ]);
  }
}

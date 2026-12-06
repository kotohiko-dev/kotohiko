import { env } from "cloudflare:workers";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { encrypt } from "../src/crypto.ts";
import { forwardUser } from "../src/forward.ts";
import type { Tweet } from "../src/text.ts";

const tweet = (id: string, overrides: Partial<Tweet> = {}): Tweet => ({
  id_str: id,
  full_text: `post ${id}`,
  in_reply_to_status_id_str: null,
  is_quote_status: false,
  retweeted_status: null,
  user: { id_str: "1", screen_name: "me" },
  ...overrides,
});

let timeline: Tweet[] = [];
let failPost = false;
let failOnce: string | undefined;
let limitOnce: string | undefined;
let duringPost: (() => Promise<unknown>) | undefined;
const posted: string[] = [];
const embeds: unknown[] = [];
const replies: unknown[] = [];

beforeEach(async () => {
  timeline = [];
  failPost = false;
  failOnce = undefined;
  limitOnce = undefined;
  duringPost = undefined;
  posted.length = 0;
  embeds.length = 0;
  replies.length = 0;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM posts"),
    env.DB.prepare("DELETE FROM users"),
    env.DB.prepare(
      "INSERT INTO users (id, bsky_did, bsky_handle, app_password_enc, x_user_id, x_username, status, last_id) VALUES (1, 'did:plc:me', 'me.bsky.social', ?1, '1', 'me', 'active', '10')",
    ).bind(await encrypt(env.ENCRYPTION_KEY, "app-password")),
  ]);
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url === "https://blog.example/post") {
      return new Response(
        '<meta property="og:title" content="Post"><meta property="og:description" content="About">',
        { headers: { "Content-Type": "text/html" } },
      );
    }
    if (url.startsWith("https://pbs.twimg.com/")) {
      return new Response("jpg", { headers: { "Content-Type": "image/jpeg" } });
    }
    if (url.endsWith("/com.atproto.repo.uploadBlob")) {
      return Response.json({
        blob: {
          $type: "blob",
          ref: { $link: "bafy" },
          mimeType: "image/jpeg",
          size: 3,
        },
      });
    }
    if (url.startsWith("https://api.socialdata.tools/")) {
      return Response.json({ next_cursor: null, tweets: timeline });
    }
    if (url.endsWith("/com.atproto.server.createSession")) {
      const { identifier, password } = JSON.parse(String(init?.body));
      if (identifier !== "me.bsky.social" || password !== "app-password") {
        return new Response("bad login", { status: 401 });
      }
      return Response.json({ accessJwt: "jwt", did: "did:plc:me" });
    }
    if (url.endsWith("/com.atproto.repo.createRecord")) {
      const { record } = JSON.parse(String(init?.body));
      if (record.text === limitOnce) {
        limitOnce = undefined;
        throw new Error("Too many subrequests by single Worker invocation.");
      }
      if (failPost || record.text === failOnce) {
        failOnce = undefined;
        return new Response("down", { status: 500 });
      }
      await duringPost?.();
      posted.push(record.text);
      embeds.push(record.embed);
      replies.push(record.reply);
      return Response.json({
        uri: `at://did:plc:me/app.bsky.feed.post/${posted.length}`,
        cid: `cid${posted.length}`,
      });
    }
    throw new Error(`unexpected fetch ${url}`);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const lastId = () =>
  env.DB.prepare("SELECT last_id FROM users WHERE id = 1").first<string>(
    "last_id",
  );

const failure = () =>
  env.DB.prepare("SELECT failure FROM users WHERE id = 1").first("failure");

const forward = () =>
  forwardUser(
    env,
    1,
    [...timeline].sort((a, b) =>
      BigInt(a.id_str) < BigInt(b.id_str) ? -1 : 1,
    ),
  );

test("forwards new own posts oldest first and skips the rest", async () => {
  timeline = [
    tweet("40"),
    tweet("30", { retweeted_status: {} }),
    tweet("20"),
    tweet("10"),
  ];
  await forward();

  expect(posted).toEqual(["post 20", "post 40"]);
  expect(await lastId()).toBe("40");
  const { results } = await env.DB.prepare(
    "SELECT x_id, bsky_uri FROM posts ORDER BY x_id",
  ).all();
  expect(results).toEqual([
    { x_id: "20", bsky_uri: "at://did:plc:me/app.bsky.feed.post/1" },
    { x_id: "40", bsky_uri: "at://did:plc:me/app.bsky.feed.post/2" },
  ]);
});

test("stops at a failed post and retries it on the next run", async () => {
  timeline = [tweet("30"), tweet("20"), tweet("10")];
  failPost = true;
  await expect(forward()).rejects.toThrow("Bluesky");
  expect(await lastId()).toBe("10");

  failPost = false;
  await forward();
  expect(posted).toEqual(["post 20", "post 30"]);
  expect(await lastId()).toBe("30");
});

test("attaches a link card for the first link in the post", async () => {
  timeline = [
    tweet("20", {
      full_text: "New post https://t.co/a",
      entities: {
        urls: [
          { url: "https://t.co/a", expanded_url: "https://blog.example/post" },
        ],
      },
    }),
    tweet("10"),
  ];
  await forward();

  expect(posted).toEqual(["New post https://blog.example/post"]);
  expect(embeds).toEqual([
    {
      $type: "app.bsky.embed.external",
      external: {
        uri: "https://blog.example/post",
        title: "Post",
        description: "About",
      },
    },
  ]);
});

test("attaches photos instead of a link card", async () => {
  timeline = [
    tweet("20", {
      full_text: "Look https://t.co/a https://t.co/img",
      entities: {
        urls: [
          { url: "https://t.co/a", expanded_url: "https://blog.example/post" },
        ],
      },
      extended_entities: {
        media: [
          {
            type: "photo",
            media_url_https: "https://pbs.twimg.com/media/a.jpg",
          },
        ],
      },
    }),
    tweet("10"),
  ];
  await forward();

  expect(posted).toEqual(["Look https://blog.example/post"]);
  expect(embeds).toEqual([
    {
      $type: "app.bsky.embed.images",
      images: [
        {
          image: {
            $type: "blob",
            ref: { $link: "bafy" },
            mimeType: "image/jpeg",
            size: 3,
          },
          alt: "",
        },
      ],
    },
  ]);
});

const reply = (id: string, parent: string, overrides: Partial<Tweet> = {}) =>
  tweet(id, {
    full_text: `@me post ${id}`,
    in_reply_to_status_id_str: parent,
    in_reply_to_user_id_str: "1",
    ...overrides,
  });

test("forwards replies to my own posts as a Bluesky thread", async () => {
  timeline = [reply("40", "30"), reply("30", "20"), tweet("20"), tweet("10")];
  await forward();

  const first = { uri: "at://did:plc:me/app.bsky.feed.post/1", cid: "cid1" };
  const second = { uri: "at://did:plc:me/app.bsky.feed.post/2", cid: "cid2" };
  expect(posted).toEqual(["post 20", "post 30", "post 40"]);
  expect(replies).toEqual([
    undefined,
    { root: first, parent: first },
    { root: first, parent: second },
  ]);
});

test("skips replies whose parent was not forwarded", async () => {
  timeline = [
    reply("40", "5"),
    reply("30", "10", { in_reply_to_user_id_str: "2" }),
    tweet("10"),
  ];
  await forward();

  expect(posted).toEqual([]);
  expect(await lastId()).toBe("40");
});

test("skips a post after three failed attempts and moves on", async () => {
  timeline = [tweet("30"), tweet("20"), tweet("10")];
  failPost = true;
  await expect(forward()).rejects.toThrow("Bluesky");
  await expect(forward()).rejects.toThrow("Bluesky");
  failPost = false;
  posted.length = 0;
  failOnce = "post 20";
  await forward();

  expect(posted).toEqual(["post 30"]);
  expect(await lastId()).toBe("30");
  expect(await failure()).toBeNull();
});

test("links to the X post when a video cannot be forwarded", async () => {
  timeline = [
    tweet("20", {
      full_text: "Long video https://t.co/vid",
      extended_entities: {
        media: [
          {
            type: "video",
            media_url_https: "https://pbs.twimg.com/thumb.jpg",
            video_info: { duration_millis: 600_000, variants: [] },
          },
        ],
      },
    }),
    tweet("10"),
  ];
  await forward();

  expect(posted).toEqual(["Long video\nhttps://x.com/me/status/20"]);
  expect(embeds).toEqual([undefined]);
});

test("stops at the subrequest limit without counting a failure", async () => {
  timeline = [tweet("30"), tweet("20"), tweet("10")];
  limitOnce = "post 30";
  await forward();
  expect(posted).toEqual(["post 20"]);
  expect(await lastId()).toBe("20");
  expect(await failure()).toBeNull();

  await forward();
  expect(posted).toEqual(["post 20", "post 30"]);
  expect(await lastId()).toBe("30");
});

test("does nothing for a user who is not active", async () => {
  await env.DB.prepare("UPDATE users SET status = 'paused' WHERE id = 1").run();
  timeline = [tweet("20")];
  await forward();
  expect(posted).toEqual([]);
  expect(await lastId()).toBe("10");
});

test("does not thread onto another user's post", async () => {
  await env.DB.prepare(
    "INSERT INTO posts (x_id, bsky_uri, bsky_cid, user_id) VALUES ('15', 'at://other/15', 'c', 2)",
  ).run();
  timeline = [reply("20", "15")];
  await forward();
  expect(posted).toEqual([]);
  expect(await lastId()).toBe("20");
});

test("a resume during forwarding is not undone by an older cursor", async () => {
  timeline = [tweet("20")];
  duringPost = () =>
    env.DB.prepare("UPDATE users SET last_id = '999' WHERE id = 1").run();
  await forward();
  expect(posted).toEqual(["post 20"]);
  expect(await lastId()).toBe("999");
});

test("a post forwarded while the account is deleted leaves no row behind", async () => {
  timeline = [tweet("20")];
  duringPost = () => env.DB.prepare("DELETE FROM users WHERE id = 1").run();
  await forward();
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM posts").first("n"),
  ).toBe(0);
});

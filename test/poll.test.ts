import { env } from "cloudflare:workers";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Job, poll } from "../src/poll.ts";
import type { Tweet } from "../src/text.ts";

const tweet = (id: string, userId: string): Tweet => ({
  id_str: id,
  full_text: `post ${id}`,
  in_reply_to_status_id_str: null,
  is_quote_status: false,
  retweeted_status: null,
  user: { id_str: userId, screen_name: `user${userId}` },
});

let results: Tweet[] = [];
const queries: string[] = [];
const sent: Job[] = [];

const addUser = (id: number, status: string, lastId: string) =>
  env.DB.prepare(
    "INSERT INTO users (id, bsky_did, bsky_handle, app_password_enc, x_user_id, x_username, status, last_id) VALUES (?1, ?2, 'h', 'enc', ?3, ?4, ?5, ?6)",
  )
    .bind(id, `did:plc:${id}`, String(id), `user${id}`, status, lastId)
    .run();

beforeEach(async () => {
  results = [];
  queries.length = 0;
  sent.length = 0;
  await env.DB.prepare("DELETE FROM users").run();
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input instanceof Request ? input.url : input));
    queries.push(url.searchParams.get("query") ?? "");
    return Response.json({ next_cursor: null, tweets: results });
  });
  vi.spyOn(env.QUEUE, "send").mockImplementation(async (body) => {
    sent.push(body);
    return {} as QueueSendResponse;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("searches active users together and queues each user's new posts", async () => {
  await addUser(1, "active", "100");
  await addUser(2, "active", "200");
  await addUser(3, "paused", "50");
  results = [
    tweet("250", "2"),
    tweet("150", "1"),
    tweet("120", "2"),
    tweet("90", "1"),
  ];

  await poll(env);

  expect(queries).toEqual([
    "(from:user1 since_id:100) OR (from:user2 since_id:200)",
  ]);
  expect(sent).toEqual([
    { userId: 1, tweets: [tweet("150", "1")] },
    { userId: 2, tweets: [tweet("250", "2")] },
  ]);
});

test("does not search when nobody is active", async () => {
  await addUser(1, "pending_x", "100");
  await poll(env);
  expect(queries).toEqual([]);
  expect(sent).toEqual([]);
});

test("splits users so that each search stays within 500 characters", async () => {
  for (let id = 1; id <= 16; id++) {
    await addUser(id, "active", "2128183553890975744");
  }
  await poll(env);
  expect(queries.length).toBeGreaterThan(1);
  for (const query of queries) expect(query.length).toBeLessThanOrEqual(500);
  expect(queries.join(" ").match(/from:/g)).toHaveLength(16);
});

test("skips active users without a username", async () => {
  await addUser(1, "active", "100");
  await env.DB.prepare("UPDATE users SET x_username = NULL").run();
  await poll(env);
  expect(queries).toEqual([]);
});

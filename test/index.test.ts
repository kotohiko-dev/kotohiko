import { env } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/index.ts";

const ctx = (access?: object) =>
  ({
    waitUntil() {},
    passThroughOnException() {},
    props: {},
    access,
  }) as unknown as ExecutionContext;

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM posts"),
    env.DB.prepare("DELETE FROM users"),
    env.DB.prepare("DELETE FROM interest"),
    env.DB.prepare("DELETE FROM route_votes"),
  ]);
});

test("unknown paths return 404", async () => {
  const res = await app.request("/unknown", {}, env, ctx());
  expect(res.status).toBe(404);
});

test("the API rejects requests that did not pass Cloudflare Access", async () => {
  const res = await app.request("/api/status", {}, env, ctx());
  expect(res.status).toBe(401);
});

test("status reports users by status and forwarded posts", async () => {
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO users (bsky_did, bsky_handle, app_password_enc, status, source) VALUES ('did:plc:a', 'a', 'enc', 'active', 'devhunt'), ('did:plc:b', 'b', 'enc', 'waitlist', NULL)",
    ),
    env.DB.prepare(
      "INSERT INTO posts (x_id, bsky_uri, bsky_cid, user_id) VALUES ('20', 'at://p/20', 'c', 1)",
    ),
    env.DB.prepare(
      "INSERT INTO interest (email, route, confirmed_at) VALUES ('a@example.com', 'x-threads', CURRENT_TIMESTAMP), ('b@example.com', 'x-mastodon', NULL)",
    ),
    env.DB.prepare(
      "INSERT INTO route_votes (route) VALUES ('x-threads'), ('x-threads'), ('instagram-tiktok')",
    ),
  ]);
  const res = await app.request(
    "/api/status",
    {},
    env,
    ctx({ aud: "aud", getIdentity: async () => undefined }),
  );
  const body = await res.json<{
    users: Record<string, number>;
    sources: Record<string, number>;
    forwarded: number;
    latest: { x_id: string }[];
    interest: Record<string, number>;
    votes: Record<string, number>;
  }>();
  expect(body.users).toEqual({ active: 1, waitlist: 1 });
  expect(body.sources).toEqual({ devhunt: 1, "(none)": 1 });
  expect(body.forwarded).toBe(1);
  expect(body.latest.map((p) => p.x_id)).toEqual(["20"]);
  expect(body.interest).toEqual({ "x-threads": 1 });
  expect(body.votes).toEqual({ "x-threads": 2, "instagram-tiktok": 1 });
});

test("the manual run endpoint is gone", async () => {
  const res = await app.request(
    "/api/run",
    { method: "POST" },
    env,
    ctx({ aud: "aud", getIdentity: async () => undefined }),
  );
  expect(res.status).toBe(404);
});

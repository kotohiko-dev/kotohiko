import { env } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import { addUserBatch, type NewUser } from "../scripts/users.ts";
import { xIdAt } from "../src/xid.ts";

const user: NewUser = {
  did: "did:plc:me",
  handle: "me.bsky.social",
  appPasswordEnc: "enc",
  xUserId: "1",
  xUsername: "me",
};

const run = (now = 1_700_000_000_000, who: NewUser = user) =>
  env.DB.batch(
    addUserBatch(who, now).map(({ sql, params }) =>
      env.DB.prepare(sql).bind(...params),
    ),
  );

const row = () =>
  env.DB.prepare(
    "SELECT id, status, last_id FROM users WHERE bsky_did = 'did:plc:me'",
  ).first<{ id: number; status: string; last_id: string }>();

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM users"),
    env.DB.prepare("DELETE FROM posts"),
    env.DB.prepare("DELETE FROM state"),
  ]);
});

test("a new install starts from the current time", async () => {
  await run();
  expect(await row()).toMatchObject({
    status: "active",
    last_id: xIdAt(1_700_000_000_000),
  });
});

test("an X ID from the current time is newer than posts made before it", () => {
  expect(BigInt(xIdAt(1_700_000_000_000))).toBeGreaterThan(
    1_720_000_000_000_000_000n,
  );
  expect(BigInt(xIdAt(1_700_000_000_000))).toBeLessThan(
    1_730_000_000_000_000_000n,
  );
});

test("the single-user install keeps its last ID and its posts", async () => {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO state (key, value) VALUES ('last_id', '42')"),
    env.DB.prepare(
      "INSERT INTO posts (x_id, bsky_uri, bsky_cid) VALUES ('42', 'at://p/42', 'c')",
    ),
  ]);
  await run();
  const me = await row();
  expect(me?.last_id).toBe("42");
  expect(
    await env.DB.prepare("SELECT user_id FROM posts WHERE x_id = '42'").first(
      "user_id",
    ),
  ).toBe(me?.id);
});

test("only the first user after the migration takes the old last ID", async () => {
  await env.DB.prepare(
    "INSERT INTO state (key, value) VALUES ('last_id', '42')",
  ).run();
  await run();
  await run(1_800_000_000_000, {
    ...user,
    did: "did:plc:second",
    xUserId: "2",
    xUsername: "second",
  });
  expect(
    await env.DB.prepare(
      "SELECT last_id FROM users WHERE bsky_did = 'did:plc:second'",
    ).first("last_id"),
  ).toBe(xIdAt(1_800_000_000_000));
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM state").first("n"),
  ).toBe(0);
});

test("rejects a non-numeric X user ID and a username with @", () => {
  expect(() => addUserBatch({ ...user, xUserId: "me" }, 0)).toThrow();
  expect(() => addUserBatch({ ...user, xUsername: "@me" }, 0)).toThrow();
});

import { env } from "cloudflare:workers";
import { beforeEach, expect, test, vi } from "vitest";
import worker from "../src/index.ts";
import { REPORT_CRON, sendReport, usageReport } from "../src/report.ts";

const NOW = Date.parse("2026-12-15T12:00:00Z");

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM posts"),
    env.DB.prepare("DELETE FROM users"),
    env.DB.prepare("DELETE FROM route_votes"),
  ]);
});

async function seed() {
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO users (id, bsky_did, bsky_handle, app_password_enc, status, source, created_at) VALUES (1, 'did:plc:a', 'secret-handle.bsky.social', 'enc', 'active', NULL, '2026-12-06 04:21:44'), (2, 'did:plc:b', 'b', 'enc', 'active', 'devhunt.org', '2026-12-15 01:00:00'), (3, 'did:plc:c', 'c', 'enc', 'pending_x', 'devhunt.org', '2026-12-15 02:00:00'), (4, 'did:plc:d', 'd', 'enc', 'paused', 'hn', '2026-12-15 03:00:00')",
    ),
    env.DB.prepare(
      "INSERT INTO route_votes (route, created_at) VALUES ('x-threads', '2026-12-14 00:00:00'), ('x-threads', '2026-12-15 01:00:00'), ('x-threads', '2026-12-15 02:00:00'), ('x-mastodon', '2026-12-15 03:00:00')",
    ),
    env.DB.prepare(
      "INSERT INTO posts (x_id, bsky_uri, bsky_cid, user_id, created_at) VALUES ('1', 'at://p/1', 'c', 1, '2026-12-13 00:00:00'), ('2', 'at://p/2', 'c', 1, '2026-12-15 05:00:00'), ('3', 'at://p/3', 'c', 2, '2026-12-15 06:00:00'), ('4', 'at://p/4', 'c', 2, '2026-12-15 07:00:00'), ('5', 'at://p/5', 'c', 2, '2026-12-15 12:00:30')",
    ),
  ]);
}

test("the report counts the last 24 hours without naming anyone", async () => {
  await seed();
  const { subject, text } = await usageReport(env, NOW);
  expect(subject).toBe("Kotohiko: 2 active, +3 sign-ups, 3 forwarded");
  expect(text).toContain("  active: 2\n  paused: 1\n  pending_x: 1");
  expect(text).toContain(
    `Beta spots left: ${env.BETA_LIMIT - 3} of ${env.BETA_LIMIT}`,
  );
  expect(text).toContain("New sign-ups: 3\n  devhunt.org: 2\n  hn: 1");
  expect(text).toContain("Posts forwarded: 3, for 2 user(s)");
  expect(text).toContain("Posts forwarded in total: 5");
  expect(text).toContain("Last post forwarded: 2026-12-15 12:00:30 UTC");
  expect(text).toContain("Route votes: 3\n  x-threads: 2\n  x-mastodon: 1");
  expect(text).not.toContain("secret-handle");
  expect(text).not.toContain("did:plc");
});

test("a quiet day still gets a report", async () => {
  const { subject, text } = await usageReport(env, NOW);
  expect(subject).toBe("Kotohiko: 0 active, no new sign-ups, 0 forwarded");
  expect(text).toContain("Users by status:\n  none");
  expect(text).toContain("New sign-ups: 0\n\n");
  expect(text).toContain("Last post forwarded: never");
  expect(text).toContain("Route votes: 0\n");
});

test("the report is sent only when an address is configured", async () => {
  const send = vi.fn(async () => ({ messageId: "m" }));
  const mail = { send } as unknown as SendEmail;
  expect(await sendReport(env, NOW)).toBe(false);
  expect(
    await sendReport(
      {
        ...env,
        REPORT_EMAIL: mail,
        REPORT_TO: "me@example.com",
        REPORT_FROM: "report@example.com",
      },
      NOW,
    ),
  ).toBe(true);
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      from: { email: "report@example.com", name: "Kotohiko" },
      to: "me@example.com",
      subject: "Kotohiko: 0 active, no new sign-ups, 0 forwarded",
    }),
  );
});

test("the daily cron sends the report instead of polling", async () => {
  const send = vi.fn(async () => ({ messageId: "m" }));
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  await worker.scheduled(
    { cron: REPORT_CRON, scheduledTime: NOW, noRetry() {} },
    {
      ...env,
      REPORT_EMAIL: { send } as unknown as SendEmail,
      REPORT_TO: "me@example.com",
      REPORT_FROM: "report@example.com",
    } as Env,
  );
  expect(send).toHaveBeenCalledOnce();
  expect(fetchSpy).not.toHaveBeenCalled();
  fetchSpy.mockRestore();
});

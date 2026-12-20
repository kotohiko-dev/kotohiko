import { Hono } from "hono";
import { forwardUser } from "./forward.ts";
import { notFoundMarkdown } from "./markdown.ts";
import { dropUnconfirmed } from "./notify.ts";
import { type Job, poll } from "./poll.ts";
import { REPORT_CRON, sendReport } from "./report.ts";
import { wantsMarkdown, web } from "./web.ts";

export const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", async (c, next) => {
  const ctx = c.executionCtx as ExecutionContext;
  if (!ctx.access) return c.text("Unauthorized", 401);
  await next();
});

app.get("/api/status", async (c) => {
  const db = c.env.DB;
  const [
    { results: users },
    { results: sources },
    count,
    { results: latest },
    { results: interest },
    { results: votes },
  ] = await Promise.all([
    db
      .prepare("SELECT status, count(*) AS n FROM users GROUP BY status")
      .all<{ status: string; n: number }>(),
    db
      .prepare(
        "SELECT coalesce(source, '(none)') AS source, count(*) AS n FROM users GROUP BY 1",
      )
      .all<{ source: string; n: number }>(),
    db.prepare("SELECT count(*) AS n FROM posts").first<number>("n"),
    db
      .prepare(
        "SELECT x_id, bsky_uri, user_id, created_at FROM posts ORDER BY created_at DESC LIMIT 5",
      )
      .all(),
    db
      .prepare(
        "SELECT route, count(*) AS n FROM interest WHERE confirmed_at IS NOT NULL GROUP BY route",
      )
      .all<{ route: string; n: number }>(),
    db
      .prepare("SELECT route, count(*) AS n FROM route_votes GROUP BY route")
      .all<{ route: string; n: number }>(),
  ]);
  return c.json({
    users: Object.fromEntries(users.map((row) => [row.status, row.n])),
    sources: Object.fromEntries(sources.map((row) => [row.source, row.n])),
    forwarded: count,
    latest,
    interest: Object.fromEntries(interest.map((row) => [row.route, row.n])),
    votes: Object.fromEntries(votes.map((row) => [row.route, row.n])),
  });
});

app.route("/", web);

app.notFound((c) => {
  c.header("Vary", "Accept");
  return wantsMarkdown(c.req.header("Accept"))
    ? c.body(notFoundMarkdown(new URL(c.req.url).origin), 404, {
        "Content-Type": "text/markdown; charset=utf-8",
      })
    : c.text("404 Not Found", 404);
});

export default {
  fetch: app.fetch,
  async scheduled(controller, env) {
    if (controller.cron === REPORT_CRON) {
      await dropUnconfirmed(env).catch((error) =>
        console.error("dropping unconfirmed signups", error),
      );
      await sendReport(env, controller.scheduledTime);
      return;
    }
    await poll(env);
  },
  async queue(batch: MessageBatch<Job>, env) {
    for (const message of batch.messages) {
      try {
        await forwardUser(env, message.body.userId, message.body.tweets);
      } catch (error) {
        console.error(`forwarding for user ${message.body.userId}`, error);
      }
    }
  },
} satisfies ExportedHandler<Env, Job>;

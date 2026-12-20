export const REPORT_CRON = "0 12 * * *";

export type ReportEnv = Env &
  Partial<{ REPORT_EMAIL: SendEmail; REPORT_TO: string; REPORT_FROM: string }>;

type Count = { key: string; n: number };

const DAY = 24 * 60 * 60 * 1000;

const sqlTime = (ms: number) =>
  new Date(ms).toISOString().replace("T", " ").slice(0, 19);

const lines = (counts: Count[]) =>
  counts.length === 0
    ? ["  none"]
    : counts.map(({ key, n }) => `  ${key}: ${n}`);

const total = (counts: Count[]) => counts.reduce((sum, { n }) => sum + n, 0);

export async function usageReport(env: Env, now: number) {
  const since = sqlTime(now - DAY);
  const until = sqlTime(now);
  const [statuses, signups, forwarded, posters, all, votes] =
    await env.DB.batch<Count | { n: number; last?: string | null }>([
      env.DB.prepare(
        "SELECT status AS key, count(*) AS n FROM users GROUP BY status ORDER BY status",
      ),
      env.DB.prepare(
        "SELECT coalesce(source, '(none)') AS key, count(*) AS n FROM users WHERE created_at >= ?1 AND created_at < ?2 GROUP BY 1 ORDER BY 2 DESC, 1",
      ).bind(since, until),
      env.DB.prepare(
        "SELECT count(*) AS n FROM posts WHERE created_at >= ?1 AND created_at < ?2",
      ).bind(since, until),
      env.DB.prepare(
        "SELECT count(DISTINCT user_id) AS n FROM posts WHERE created_at >= ?1 AND created_at < ?2",
      ).bind(since, until),
      env.DB.prepare(
        "SELECT count(*) AS n, max(created_at) AS last FROM posts",
      ),
      env.DB.prepare(
        "SELECT route AS key, count(*) AS n FROM route_votes WHERE created_at >= ?1 AND created_at < ?2 GROUP BY 1 ORDER BY 2 DESC, 1",
      ).bind(since, until),
    ]);
  const byStatus = statuses.results as Count[];
  const bySource = signups.results as Count[];
  const byRoute = votes.results as Count[];
  const holding = byStatus
    .filter(({ key }) => key === "active" || key === "paused")
    .reduce((sum, { n }) => sum + n, 0);
  const active = byStatus.find(({ key }) => key === "active")?.n ?? 0;
  const newUsers = total(bySource);
  const posts = (forwarded.results[0] as { n: number }).n;
  const lastPost = (all.results[0] as { last: string | null }).last;
  const subject = `Kotohiko: ${active} active, ${
    newUsers === 0
      ? "no new sign-ups"
      : `+${newUsers} sign-up${newUsers === 1 ? "" : "s"}`
  }, ${posts} forwarded`;
  const text = [
    `Kotohiko usage for the 24 hours up to ${until} UTC`,
    "",
    "Users by status:",
    ...lines(byStatus),
    `Beta spots left: ${Math.max(env.BETA_LIMIT - holding, 0)} of ${env.BETA_LIMIT}`,
    "",
    `New sign-ups: ${newUsers}`,
    ...(newUsers === 0 ? [] : lines(bySource)),
    "",
    `Posts forwarded: ${posts}, for ${(posters.results[0] as { n: number }).n} user(s)`,
    `Posts forwarded in total: ${(all.results[0] as { n: number }).n}`,
    `Last post forwarded: ${lastPost ? `${lastPost} UTC` : "never"}`,
    "",
    `Route votes: ${total(byRoute)}`,
    ...(byRoute.length === 0 ? [] : lines(byRoute)),
    "",
  ].join("\n");
  return { subject, text };
}

export async function sendReport(env: ReportEnv, now: number) {
  if (!env.REPORT_EMAIL || !env.REPORT_TO || !env.REPORT_FROM) return false;
  const { subject, text } = await usageReport(env, now);
  await env.REPORT_EMAIL.send({
    from: { email: env.REPORT_FROM, name: "Kotohiko" },
    to: env.REPORT_TO,
    subject,
    text,
  });
  return true;
}

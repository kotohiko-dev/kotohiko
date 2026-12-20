import { env } from "cloudflare:workers";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { promoteWaitlist, verificationCode } from "../src/account.ts";
import { app } from "../src/index.ts";
import { dropUnconfirmed } from "../src/notify.ts";
import type { Profile } from "../src/socialdata.ts";
import { signupSource, wantsMarkdown } from "../src/web.ts";
import { xIdAt } from "../src/xid.ts";

let profile: Profile | null = null;
let mails: { to: string; text: string; key: string | null }[] = [];
let resendStatus = 200;
const ORIGIN = "http://localhost";

beforeEach(async () => {
  profile = null;
  mails = [];
  resendStatus = 200;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM posts"),
    env.DB.prepare("DELETE FROM users"),
    env.DB.prepare("DELETE FROM interest"),
    env.DB.prepare("DELETE FROM route_votes"),
  ]);
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.endsWith("/com.atproto.server.createSession")) {
      const { identifier, password } = JSON.parse(String(init?.body));
      if (password !== "app-password") {
        return new Response("bad", { status: 401 });
      }
      return Response.json({
        accessJwt: "jwt",
        did: `did:plc:${identifier}`,
        handle: identifier,
      });
    }
    if (url.startsWith("https://api.socialdata.tools/twitter/user/")) {
      return profile
        ? Response.json(profile)
        : new Response("not found", { status: 404 });
    }
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      const form = new URLSearchParams(String(init?.body));
      if (form.get("response") === "network-down") {
        throw new TypeError("network down");
      }
      return Response.json({
        success: form.get("secret") === "turnstile-secret",
        action: form.get("response") === "vote-token" ? "vote" : "notify",
        hostname:
          form.get("response") === "other-site" ? "example.com" : "localhost",
      });
    }
    if (url === "https://api.resend.com/emails") {
      const { to, text } = JSON.parse(String(init?.body));
      if (resendStatus === 0) throw new TypeError("network down");
      if (resendStatus !== 200)
        return new Response("no", { status: resendStatus });
      mails.push({
        to,
        text,
        key: new Headers(init?.headers).get("Idempotency-Key"),
      });
      return Response.json({ id: "email-id" });
    }
    throw new Error(`unexpected fetch ${url}`);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const post = (path: string, fields: Record<string, string>, cookie = "") =>
  app.request(
    path,
    {
      method: "POST",
      headers: { Origin: ORIGIN, Cookie: cookie },
      body: new URLSearchParams(fields),
    },
    env,
  );

const get = (path: string, cookie = "") =>
  app.request(path, { headers: { Cookie: cookie } }, env);

async function signIn(handle = "me.bsky.social"): Promise<string> {
  const res = await post("/login", { handle, password: "app-password" });
  expect(res.status).toBe(303);
  return (res.headers.get("Set-Cookie") ?? "").split(";")[0];
}

const userId = (handle = "me.bsky.social") =>
  env.DB.prepare("SELECT id FROM users WHERE bsky_handle = ?1")
    .bind(handle)
    .first<number>("id");

const user = (handle = "me.bsky.social") =>
  env.DB.prepare("SELECT * FROM users WHERE bsky_handle = ?1")
    .bind(handle)
    .first<Record<string, unknown>>();

async function verified(xId = "1", handle = "me.bsky.social") {
  const cookie = await signIn(handle);
  const code = await verificationCode(env, (await userId(handle)) as number);
  profile = {
    id_str: xId,
    screen_name: `x${xId}`,
    description: `hello ${code}`,
    protected: false,
  };
  const res = await post("/verify-x", { username: `x${xId}` }, cookie);
  expect(res.status).toBe(303);
  return cookie;
}

test("the start page offers sign-in with Bluesky", async () => {
  const res = await get("/");
  expect(res.status).toBe(200);
  expect(await res.text()).toContain("Sign in with Bluesky");
});

test("a wrong app password does not sign in", async () => {
  const res = await post("/login", {
    handle: "me.bsky.social",
    password: "wrong",
  });
  expect(res.status).toBe(401);
  expect(res.headers.get("Set-Cookie")).toBeNull();
  expect(await user()).toBeNull();
  const page = await res.text();
  expect(page).toContain('value="me.bsky.social"');
  expect(page).not.toContain("wrong");
});

test("signing in stores the user with an encrypted app password", async () => {
  const cookie = await signIn("@me.bsky.social");
  const row = await user();
  expect(row).toMatchObject({
    bsky_did: "did:plc:me.bsky.social",
    status: "pending_x",
  });
  expect(row?.app_password_enc).not.toContain("app-password");
  const page = await (await get("/dashboard", cookie)).text();
  expect(page).toContain(await verificationCode(env, row?.id as number));
  expect(page).toContain('action="/notify"');
});

test("signing in again updates the same user", async () => {
  await signIn();
  await signIn();
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM users").first("n"),
  ).toBe(1);
});

test("verifying X activates the user from the current time", async () => {
  const before = BigInt(xIdAt(Date.now() - 1000));
  const cookie = await verified();
  const row = await user();
  expect(row).toMatchObject({
    status: "active",
    x_user_id: "1",
    x_username: "x1",
  });
  expect(BigInt(row?.last_id as string)).toBeGreaterThan(before);
  expect(await (await get("/dashboard", cookie)).text()).toContain(
    "Forwarding is on",
  );
});

test("verifying X explains each failure", async () => {
  const cookie = await signIn();
  const cases: [Profile | null, string, string][] = [
    [null, "x1", "was not found"],
    [null, "not a name!", "without @"],
    [
      { id_str: "1", screen_name: "x1", description: "", protected: true },
      "x1",
      "is protected",
    ],
    [
      {
        id_str: "1",
        screen_name: "x1",
        description: "no code",
        protected: false,
      },
      "x1",
      "not in that account",
    ],
  ];
  for (const [p, username, message] of cases) {
    profile = p;
    const res = await post("/verify-x", { username }, cookie);
    expect(await res.text()).toContain(message);
  }
  expect((await user())?.status).toBe("pending_x");
});

test("an X account cannot be connected twice", async () => {
  await verified("1", "a.bsky.social");
  const cookie = await signIn("b.bsky.social");
  const code = await verificationCode(
    env,
    (await userId("b.bsky.social")) as number,
  );
  profile = {
    id_str: "1",
    screen_name: "x1",
    description: code,
    protected: false,
  };
  const res = await post("/verify-x", { username: "x1" }, cookie);
  expect(await res.text()).toContain("already connected");
});

test("when the beta is full, new users wait and are promoted later", async () => {
  for (let i = 0; i < env.BETA_LIMIT; i++) {
    await env.DB.prepare(
      "INSERT INTO users (bsky_did, bsky_handle, app_password_enc, status) VALUES (?1, 'h', 'enc', 'paused')",
    )
      .bind(`did:plc:full${i}`)
      .run();
  }
  const cookie = await verified();
  expect((await user())?.status).toBe("waitlist");
  expect((await user())?.last_id).toBeNull();
  expect(await (await get("/dashboard", cookie)).text()).toContain(
    "Position 1",
  );

  await promoteWaitlist(env, Date.now());
  expect((await user())?.status).toBe("waitlist");

  await env.DB.prepare(
    "DELETE FROM users WHERE bsky_did = 'did:plc:full0'",
  ).run();
  await promoteWaitlist(env, 1_800_000_000_000);
  expect(await user()).toMatchObject({
    status: "active",
    last_id: xIdAt(1_800_000_000_000),
  });
});

test("pausing and resuming skips posts made while paused", async () => {
  const cookie = await verified();
  await post("/pause", {}, cookie);
  expect((await user())?.status).toBe("paused");
  const paused = (await user())?.last_id as string;
  await post("/resume", {}, cookie);
  const row = await user();
  expect(row?.status).toBe("active");
  expect(BigInt(row?.last_id as string)).toBeGreaterThanOrEqual(BigInt(paused));
});

test("deleting the account needs confirmation and removes everything", async () => {
  const cookie = await verified();
  const id = (await userId()) as number;
  await env.DB.prepare(
    "INSERT INTO posts (x_id, bsky_uri, bsky_cid, user_id) VALUES ('5', 'at://p/5', 'c', ?1)",
  )
    .bind(id)
    .run();

  await post("/delete", {}, cookie);
  expect(await user()).not.toBeNull();

  const res = await post("/delete", { confirm: "yes" }, cookie);
  expect(res.headers.get("Location")).toBe("/");
  expect(await user()).toBeNull();
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM posts").first("n"),
  ).toBe(0);
  expect((await get("/dashboard", cookie)).headers.get("Location")).toBe("/");
});

test("rejects form posts from another site", async () => {
  const res = await app.request(
    "/login",
    {
      method: "POST",
      headers: { Origin: "https://evil.example" },
      body: new URLSearchParams({
        handle: "me.bsky.social",
        password: "app-password",
      }),
    },
    env,
  );
  expect(res.status).toBe(403);
  expect(await user()).toBeNull();
});

test("a missing or forged session cookie leads back to sign-in", async () => {
  await signIn();
  const id = await userId();
  expect((await get("/dashboard")).headers.get("Location")).toBe("/");
  expect(
    (await get("/dashboard", `session=${id}.forged`)).headers.get("Location"),
  ).toBe("/");
});

test("a deleted account's cookie does not sign in as a later account", async () => {
  const old = await verified("1", "old.bsky.social");
  await post("/delete", { confirm: "yes" }, old);
  await signIn("new.bsky.social");
  const res = await get("/dashboard", old);
  expect(res.headers.get("Location")).toBe("/");
});

test("the terms and privacy pages are public and linked from sign-in", async () => {
  for (const [path, heading] of [
    ["/terms", "Terms of Service"],
    ["/privacy", "Privacy Policy"],
  ]) {
    const res = await get(path);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain(heading);
  }
  const start = await (await get("/")).text();
  expect(start).toContain('href="/terms"');
  expect(start).toContain('href="/privacy"');
});

test("the signup source comes from the link tag or the referring site", () => {
  const home = "https://kotohiko.com/";
  expect(signupSource(`${home}?ref=DevHunt`, undefined)).toBe("devhunt");
  expect(signupSource(`${home}?utm_source=producthunt`, undefined)).toBe(
    "producthunt",
  );
  expect(signupSource(home, "https://news.ycombinator.com/item?id=1")).toBe(
    "news.ycombinator.com",
  );
  expect(signupSource(home, "https://kotohiko.com/privacy")).toBeUndefined();
  expect(signupSource(home, "not a url")).toBeUndefined();
  expect(signupSource(`${home}?ref=<b>`, undefined)).toBeUndefined();
});

test("signing up keeps where the user came from, once", async () => {
  const page = await (
    await app.request(
      "/",
      { headers: { Referer: "https://news.ycombinator.com/" } },
      env,
    )
  ).text();
  expect(page).not.toContain('name="password"');
  expect(page).toContain('href="/signin?ref=news.ycombinator.com"');
  const signin = await (await get("/signin?ref=news.ycombinator.com")).text();
  expect(signin).toContain('name="password"');
  expect(signin).toContain('name="source" value="news.ycombinator.com"');
  expect(signin).not.toContain("devhunt.org/badge");

  const login = (source: string) =>
    post("/login", {
      handle: "me.bsky.social",
      password: "app-password",
      source,
    });
  await login("news.ycombinator.com");
  expect((await user())?.source).toBe("news.ycombinator.com");
  await login("devhunt");
  expect((await user())?.source).toBe("news.ycombinator.com");

  await post("/login", {
    handle: "other.bsky.social",
    password: "app-password",
    source: "<script>",
  });
  expect((await user("other.bsky.social"))?.source).toBeNull();
});

test("only the home page loads the DevHunt badge", async () => {
  const badge = "devhunt.org/badge/kotohiko.svg";
  expect(await (await get("/")).text()).toContain(badge);
  expect(await (await get("/privacy")).text()).not.toContain(badge);
  const failed = await post("/login", {
    handle: "me.bsky.social",
    password: "wrong",
  });
  expect(await failed.text()).not.toContain(badge);
});

test("public pages answer in Markdown when asked, and say so in HTML", async () => {
  const md = { Accept: "text/markdown" };
  for (const [path, heading] of [
    ["/", "# Kotohiko"],
    ["/terms", "# Terms of Service"],
    ["/privacy", "# Privacy Policy"],
  ]) {
    const res = await app.request(path, { headers: md }, env);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/markdown");
    expect(res.headers.get("Vary")).toBe("Accept");
    const text = await res.text();
    expect(text).toContain(heading);
    expect(text).not.toMatch(/<[a-z/]/);

    const page = await get(path);
    expect(page.headers.get("Content-Type")).toContain("text/html");
    expect(page.headers.get("Vary")).toBe("Accept");
    expect(page.headers.get("Link")).toContain('type="text/markdown"');
  }
  const privacyMd = await (
    await app.request("/privacy", { headers: md }, env)
  ).text();
  expect(privacyMd).toContain(
    "[privacy@kotohiko.com](mailto:privacy@kotohiko.com)",
  );
  expect(privacyMd).toContain("- **Cloudflare, Inc.**");
});

test("Markdown is chosen only when the Accept header allows it", () => {
  expect(wantsMarkdown("text/markdown")).toBe(true);
  expect(wantsMarkdown("text/html, text/markdown;q=0.5")).toBe(true);
  expect(wantsMarkdown("TEXT/Markdown ; Q=1")).toBe(true);
  expect(wantsMarkdown("text/html, text/markdown;q=0")).toBe(false);
  expect(wantsMarkdown("text/markdown;q=0.0")).toBe(false);
  expect(wantsMarkdown("text/html")).toBe(false);
  expect(wantsMarkdown(undefined)).toBe(false);
});

test("robots.txt and the sitemap point agents at the public pages", async () => {
  const robots = await (await get("/robots.txt")).text();
  expect(robots).toContain(
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
  );
  expect(robots).toContain("Disallow: /dashboard");
  expect(robots).toContain("Sitemap: http://localhost/sitemap.xml");
  const sitemap = await get("/sitemap.xml");
  expect(sitemap.headers.get("Content-Type")).toContain("application/xml");
  const xml = await sitemap.text();
  for (const path of ["/", "/terms", "/privacy"]) {
    expect(xml).toContain(`<loc>http://localhost${path}</loc>`);
  }
  expect(xml).toContain(
    "<loc>http://localhost/terms</loc><lastmod>2026-12-07</lastmod>",
  );
  expect(xml).toContain(
    "<loc>http://localhost/privacy</loc><lastmod>2026-12-20</lastmod>",
  );
});

test("a missing page is a 404, in Markdown when asked", async () => {
  const md = await app.request(
    "/nope",
    { headers: { Accept: "text/markdown" } },
    env,
  );
  expect(md.status).toBe(404);
  expect(await md.text()).toContain("[Sitemap](http://localhost/sitemap.xml)");
  expect(md.headers.get("Vary")).toBe("Accept");
  const plain = await get("/nope");
  expect(plain.status).toBe(404);
  expect(plain.headers.get("Vary")).toBe("Accept");
  expect(plain.headers.get("Content-Type")).toContain("text/plain");
});

test("the landing page describes the app as structured data", async () => {
  const page = await (await get("/")).text();
  const json = page.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )?.[1];
  expect(JSON.parse(json ?? "")).toMatchObject({
    "@type": "WebApplication",
    name: "Kotohiko",
    url: "http://localhost/",
  });
});

test("every page links the favicon, which is served as SVG", async () => {
  const page = await (await get("/")).text();
  expect(page).toContain('href="/favicon.svg"');
  const res = await get("/favicon.svg");
  expect(res.status).toBe(200);
  expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
  expect(await res.text()).toContain("<svg");
});

test("the landing page has a share card served from the same origin", async () => {
  const page = await (await get("/")).text();
  expect(page).toContain('content="http://localhost/og.jpg"');
  expect(page).toContain('content="summary_large_image"');
  expect(page).toContain('<link rel="canonical" href="http://localhost/" />');
  const res = await get("/og.jpg");
  expect(res.status).toBe(200);
  expect(res.headers.get("Content-Type")).toBe("image/jpeg");
  const bytes = new Uint8Array(await res.arrayBuffer());
  expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
});

test("the landing page serves its proof screenshots", async () => {
  const page = await (await get("/")).text();
  expect(page).toContain("Post on X.");
  for (const name of ["x", "bluesky"]) {
    expect(page).toContain(`/proof/${name}.webp`);
    const res = await get(`/proof/${name}.webp`);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/webp");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(new TextDecoder().decode(bytes.slice(8, 12))).toBe("WEBP");
  }
  expect((await get("/proof/other.webp")).status).toBe(404);
  expect((await get("/proof/constructor.webp")).status).toBe(404);
});

test("notify stores the email once per picked route and sends one confirmation", async () => {
  const body = new URLSearchParams([
    ["email", " Me@Example.com "],
    ["route", "instagram-tiktok"],
    ["route", "x-threads"],
    ["route", "instagram-tiktok"],
    ["route", "unknown"],
  ]);
  const send = () =>
    app.request(
      "/notify",
      { method: "POST", headers: { Origin: ORIGIN }, body },
      env,
    );
  const first = await send();
  expect(first.status).toBe(200);
  expect(await first.text()).toContain("Check your email");
  expect((await send()).status).toBe(200);
  expect(mails).toHaveLength(1);
  expect(mails[0].to).toBe("me@example.com");
  const { results } = await env.DB.prepare(
    "SELECT email, route, token, confirmed_at FROM interest ORDER BY route",
  ).all<{ email: string; route: string; token: string; confirmed_at: null }>();
  expect(results.map((row) => [row.email, row.route])).toEqual([
    ["me@example.com", "instagram-tiktok"],
    ["me@example.com", "x-threads"],
  ]);
  expect(results[0].token).toBe(results[1].token);
  expect(mails[0].text).toContain(
    `${ORIGIN}/notify/confirm?token=${results[0].token}`,
  );
  expect(mails[0].key).toBe(`confirm-${results[0].token}`);
  expect(results.every((row) => row.confirmed_at === null)).toBe(true);
});

test("with Turnstile set up, notify needs a valid token for this site", async () => {
  const guarded = {
    ...env,
    TURNSTILE_SITE_KEY: "site-key",
    TURNSTILE_SECRET: "turnstile-secret",
  };
  const home = await (await app.request("/", {}, guarded)).text();
  expect(home).not.toContain("cf-turnstile");
  const signin = await (await app.request("/signin", {}, guarded)).text();
  expect(signin).toContain('name="password"');
  expect(signin).not.toContain("cf-turnstile");
  expect(home).toContain('href="/notify"');
  const notify = await (await app.request("/notify", {}, guarded)).text();
  expect(notify).toContain('data-sitekey="site-key"');
  expect(notify).toContain('data-action="vote"');
  const vote = (fields: Record<string, string>) =>
    app.request(
      "/notify/vote",
      {
        method: "POST",
        headers: { Origin: ORIGIN },
        body: new URLSearchParams({ route: "x-threads", ...fields }),
      },
      guarded,
    );
  expect((await vote({})).status).toBe(400);
  expect((await vote({ "cf-turnstile-response": "token" })).status).toBe(400);
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM route_votes").first("n"),
  ).toBe(0);
  expect((await vote({ "cf-turnstile-response": "vote-token" })).status).toBe(
    303,
  );
  expect(
    await (await app.request("/notify?route=x-threads", {}, guarded)).text(),
  ).toContain('data-action="notify"');
  const send = (fields: Record<string, string>) =>
    app.request(
      "/notify",
      {
        method: "POST",
        headers: { Origin: ORIGIN },
        body: new URLSearchParams({
          email: "me@example.com",
          route: "x-threads",
          ...fields,
        }),
      },
      guarded,
    );
  const rejected = await send({});
  expect(rejected.status).toBe(400);
  expect(await rejected.text()).toContain('href="/notify?route=x-threads"');
  expect((await send({ "cf-turnstile-response": "other-site" })).status).toBe(
    400,
  );
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM interest").first("n"),
  ).toBe(0);
  expect(mails).toHaveLength(0);
  expect((await send({ "cf-turnstile-response": "token" })).status).toBe(200);
  expect(mails).toHaveLength(1);
  expect((await send({ "cf-turnstile-response": "network-down" })).status).toBe(
    400,
  );
  expect(await (await get("/")).text()).not.toContain("cf-turnstile");
  const secretOnly = { ...env, TURNSTILE_SECRET: "turnstile-secret" };
  expect(
    (
      await app.request(
        "/notify",
        {
          method: "POST",
          headers: { Origin: ORIGIN },
          body: new URLSearchParams({
            email: "other@example.com",
            route: "x-threads",
          }),
        },
        secretOnly,
      )
    ).status,
  ).toBe(200);
});

const linkIn = (text: string) =>
  new URL(text.match(/http\S+/)?.[0] ?? "http://x").searchParams.get("token") ??
  "";

test("a vote counts one route, then offers email for it with a way to skip", async () => {
  const notify = await (await get("/notify")).text();
  expect(notify).toContain('action="/notify/vote"');
  expect(notify).not.toContain('type="checkbox"');
  const res = await post("/notify/vote", { route: "x-threads" });
  expect(res.status).toBe(303);
  const location = res.headers.get("Location") ?? "";
  expect(location).toBe("/notify?route=x-threads&voted");
  const thanks = await (await get(location)).text();
  expect(thanks).toContain("Thanks for your vote");
  expect(thanks).toContain(
    '<input type="hidden" name="route" value="x-threads" />',
  );
  expect(thanks).toContain('href="/">Skip</a>');
  await get(location);
  const again = await (await get("/notify?route=x-threads")).text();
  expect(again).not.toContain("Thanks for your vote");
  expect(again).toContain('name="email"');
  expect(await (await get("/notify?route=nope")).text()).toContain(
    'action="/notify/vote"',
  );
  expect((await post("/notify/vote", { route: "nope" })).status).toBe(400);
  expect((await post("/notify/vote", {})).status).toBe(400);
  const { results } = await env.DB.prepare(
    "SELECT route FROM route_votes",
  ).all();
  expect(results).toEqual([{ route: "x-threads" }]);
  expect(mails).toHaveLength(0);
});

test("a confirmation link covers only the routes it names", async () => {
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  await post("/notify", { email: "me@example.com", route: "x-mastodon" });
  expect(mails).toHaveLength(1);
  expect(mails[0].text).toContain("X to Threads");
  expect(mails[0].text).not.toContain("X to Mastodon");
  const token = linkIn(mails[0].text);
  const page = await (await get(`/notify/confirm?token=${token}`)).text();
  expect(page).toContain("X to Threads");
  expect(page).not.toContain("X to Mastodon");
  expect(await (await post("/notify/confirm", { token })).text()).toContain(
    "You are on the list",
  );
  const { results } = await env.DB.prepare(
    "SELECT route, confirmed_at IS NOT NULL AS done FROM interest ORDER BY route",
  ).all();
  expect(results).toEqual([
    { route: "x-mastodon", done: 0 },
    { route: "x-threads", done: 1 },
  ]);
  expect((await post("/notify/confirm", { token })).status).toBe(400);
  expect((await get(`/notify/confirm?token=${token}`)).status).toBe(400);
});

test("one confirmation email a day per address, confirmed or not", async () => {
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  await post("/notify/confirm", { token: linkIn(mails[0].text) });
  const again = await post("/notify", {
    email: "me@example.com",
    route: "x-mastodon",
  });
  expect(await again.text()).toContain("Check your email");
  expect(mails).toHaveLength(1);
  await env.DB.prepare(
    "UPDATE interest SET sent_at = datetime('now', '-2 days') WHERE sent_at IS NOT NULL",
  ).run();
  await post("/notify", { email: "me@example.com", route: "x-mastodon" });
  expect(mails).toHaveLength(2);
  expect(mails[1].text).toContain("X to Mastodon");
  expect(mails[1].text).not.toContain("X to Threads");
});

test("an old confirmation link no longer works", async () => {
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  const token = linkIn(mails[0].text);
  await env.DB.prepare(
    "UPDATE interest SET created_at = datetime('now', '-8 days')",
  ).run();
  expect((await get(`/notify/confirm?token=${token}`)).status).toBe(400);
  expect((await post("/notify/confirm", { token })).status).toBe(400);
  expect((await post("/notify/confirm", { token: "" })).status).toBe(400);
});

test("notify says so when the confirmation cannot be sent", async () => {
  for (const status of [500, 0]) {
    resendStatus = status;
    const res = await post("/notify", {
      email: "me@example.com",
      route: "x-threads",
    });
    expect(res.status).toBe(503);
    expect(
      await env.DB.prepare("SELECT sent_at FROM interest").first("sent_at"),
    ).toBeNull();
  }
  resendStatus = 200;
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  expect(mails).toHaveLength(1);
});

test("unconfirmed signups are dropped 7 days after they were left", async () => {
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO interest (email, route, created_at, sent_at) VALUES ('old@example.com', 'x-threads', datetime('now', '-8 days'), datetime('now'))",
    ),
    env.DB.prepare(
      "INSERT INTO interest (email, route, created_at) VALUES ('new@example.com', 'x-threads', datetime('now', '-6 days'))",
    ),
    env.DB.prepare(
      "INSERT INTO interest (email, route, created_at, confirmed_at) VALUES ('kept@example.com', 'x-threads', datetime('now', '-8 days'), datetime('now', '-8 days'))",
    ),
  ]);
  await dropUnconfirmed(env);
  const { results } = await env.DB.prepare(
    "SELECT email FROM interest ORDER BY email",
  ).all();
  expect(results).toEqual([
    { email: "kept@example.com" },
    { email: "new@example.com" },
  ]);
});

test("a signup older than 7 days starts over, and its old link is dead", async () => {
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  const token = linkIn(mails[0].text);
  await env.DB.prepare(
    "UPDATE interest SET created_at = datetime('now', '-8 days'), sent_at = datetime('now', '-8 days')",
  ).run();
  expect((await post("/notify/confirm", { token })).status).toBe(400);
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  expect(mails).toHaveLength(2);
  expect((await post("/notify/confirm", { token })).status).toBe(400);
  expect(
    (await post("/notify/confirm", { token: linkIn(mails[1].text) })).status,
  ).toBe(200);
});

test("asking again never replaces a link that still works", async () => {
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  const token = linkIn(mails[0].text);
  await env.DB.prepare(
    "UPDATE interest SET sent_at = datetime('now', '-2 days')",
  ).run();
  await post("/notify", { email: "me@example.com", route: "x-threads" });
  expect(mails).toHaveLength(1);
  expect((await post("/notify/confirm", { token })).status).toBe(200);
});

test("notify rejects a bad email or no route", async () => {
  expect(
    (await post("/notify", { email: "nope", route: "x-threads" })).status,
  ).toBe(400);
  expect((await post("/notify", { email: "me@example.com" })).status).toBe(400);
  const malformed = await app.request(
    "/notify",
    {
      method: "POST",
      headers: { Origin: ORIGIN, "Content-Type": "multipart/form-data" },
      body: "x",
    },
    env,
  );
  expect(malformed.status).toBe(400);
  expect(
    await env.DB.prepare("SELECT count(*) AS n FROM interest").first("n"),
  ).toBe(0);
});

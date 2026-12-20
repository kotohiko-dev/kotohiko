import type { Context } from "hono";
import { Hono } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { csrf } from "hono/csrf";
import { createMiddleware } from "hono/factory";
import { html } from "hono/html";
import {
  type Account,
  deleteAccount,
  findAccount,
  forwardedCount,
  pause,
  resume,
  signIn,
  type VerifyResult,
  verificationCode,
  verifyX,
  waitlistPosition,
} from "./account.ts";
import {
  landingPage,
  notifyForm,
  ROUTES,
  signInForm,
  turnstile,
} from "./landing.ts";
import { ARROW, alert, type Body, MARK_SVG, page, REPO } from "./layout.ts";
import { privacy, terms } from "./legal.ts";
import {
  landingMarkdown,
  PUBLIC_PATHS,
  proseMarkdown,
  robots,
  sitemap,
} from "./markdown.ts";
import {
  confirm,
  type NotifyEnv,
  passesTurnstile,
  pendingRoutes,
  signUp,
} from "./notify.ts";
import { og, proof } from "./proof.ts";

type Env2 = { Bindings: NotifyEnv; Variables: { account: Account } };

const COOKIE = "session";

const SOURCE = /^[a-z0-9][a-z0-9.-]{0,63}$/;

const validSource = (value: string | null | undefined) => {
  const source = value?.trim().toLowerCase();
  return source && SOURCE.test(source) ? source : undefined;
};

export function signupSource(
  url: string,
  referer: string | undefined,
): string | undefined {
  const { searchParams, hostname } = new URL(url);
  const tagged = searchParams.get("ref") ?? searchParams.get("utm_source");
  if (tagged) return validSource(tagged);
  if (!referer || !URL.canParse(referer)) return undefined;
  const from = new URL(referer).hostname;
  return from === hostname ? undefined : validSource(from);
}

const MESSAGES: Record<
  Exclude<VerifyResult, "active" | "waitlist" | "unchanged">,
  string
> = {
  invalid_username: "Enter your X username, without @.",
  not_found: "That X account was not found.",
  protected:
    "That X account is protected. Kotohiko can only read public accounts.",
  code_missing:
    "The code is not in that account's bio yet. Save your bio on X and try again.",
  taken: "That X account is already connected to another Bluesky account.",
};

const pill = (kind: "live" | "waiting" | "idle", label: string) =>
  html`<span class="pill ${kind}"><span class="dot"></span>${label}</span>`;

const route = (account: Account) =>
  html`<div class="row">
    <div class="route">
      <div class="end">
        <span class="k">X</span
        ><b>${account.x_username ? `@${account.x_username}` : "Not connected"}</b>
      </div>
      ${ARROW}
      <div class="end">
        <span class="k">Bluesky</span><b>@${account.bsky_handle}</b>
      </div>
    </div>
  </div>`;

async function dashboard(c: Context<Env2>, error?: string) {
  const account = c.get("account");
  const env = c.env;
  let main: Body;
  switch (account.status) {
    case "pending_x": {
      const code = await verificationCode(env, account.id);
      main = html`<div class="head">
          <h1>Connect your X account</h1>
          ${pill("idle", "Not connected")}
        </div>
        <p class="lead">
          Prove the X account is yours. Your X account must be public.
        </p>
        <ol class="steps">
          <li>
            <div>
              Add this code anywhere in your X bio and save it.
              <code class="code">${code}</code>
            </div>
          </li>
          <li>Enter your X username below.</li>
          <li>After it is verified, you can remove the code from your bio.</li>
        </ol>
        ${alert(error)}
        <form method="post" action="/verify-x">
          <div class="fields">
            <label
              >X username
              <span class="prefixed"
                ><span aria-hidden="true">@</span
                ><input
                  type="text"
                  name="username"
                  placeholder="you"
                  autocapitalize="none"
                  spellcheck="false"
                  required
              /></span>
            </label>
            <button class="primary block" type="submit">Verify</button>
          </div>
        </form>`;
      break;
    }
    case "waitlist":
      main = html`<div class="head">
          <h1>You are on the waitlist</h1>
          ${pill("waiting", "Waiting")}
        </div>
        <p class="lead">
          The free beta is full. Forwarding starts automatically when a spot
          opens. Check back here.
        </p>
        <div class="panel">
          ${route(account)}
          <dl class="row">
            <dt>Your place</dt>
            <dd>Position ${await waitlistPosition(env, account.id)}</dd>
          </dl>
        </div>`;
      break;
    case "active":
      main = html`<div class="head">
          <h1>Forwarding is on</h1>
          ${pill("live", "Live")}
        </div>
        <p class="lead">
          Kotohiko checks X every 15 minutes and forwards new posts by
          @${account.x_username} to Bluesky as @${account.bsky_handle}.
        </p>
        <div class="panel">
          ${route(account)}
          <dl class="row">
            <dt>Posts forwarded so far</dt>
            <dd>${(await forwardedCount(env, account.id)) ?? 0}</dd>
          </dl>
          <dl class="row">
            <dt>Checks for new posts</dt>
            <dd>Every 15 minutes</dd>
          </dl>
        </div>
        <form method="post" action="/pause" class="actions">
          <button class="secondary" type="submit">Pause</button>
        </form>`;
      break;
    case "paused":
      main = html`<div class="head">
          <h1>Forwarding is paused</h1>
          ${pill("waiting", "Paused")}
        </div>
        <p class="lead">
          When you resume, posts made while paused are not forwarded. Kotohiko
          starts again from new posts.
        </p>
        <div class="panel">${route(account)}</div>
        <form method="post" action="/resume" class="actions">
          <button class="primary" type="submit">Resume</button>
        </form>`;
      break;
  }
  return c.html(
    page(
      "Kotohiko",
      html`<span class="handle">@${account.bsky_handle}</span>
        <form method="post" action="/logout">
          <button class="quiet" type="submit">Sign out</button>
        </form>`,
      html`${main}
        <section class="account" aria-labelledby="next-heading">
          <h2 id="next-heading">Coming next</h2>
          <p>
            Kotohiko is adding more routes. Leave your email to hear once when a
            route you pick opens.
          </p>
          ${notifyForm(env.TURNSTILE_SITE_KEY)}
        </section>
        <section class="account" aria-labelledby="account-heading">
          <h2 id="account-heading">Account</h2>
          <div class="panel" style="margin-top: 0">
            <div class="row">
              <span>Signed in as @${account.bsky_handle}</span>
            </div>
            <details class="delete">
              <summary>Delete account</summary>
              <form method="post" action="/delete">
                <label class="confirm"
                  ><input type="checkbox" name="confirm" value="yes" required />
                  Delete my account, my stored app password, and my forwarding
                  history. Posts already on Bluesky stay there.</label
                >
                <button class="danger" type="submit">Delete account</button>
              </form>
            </details>
          </div>
        </section>`,
      "wide",
    ),
  );
}

export const web = new Hono<Env2>();

const sameOrigin = csrf();

const legalSide = html`<a href="/signin">Sign in</a><a href="${REPO}">GitHub</a>`;

web.get("/favicon.svg", (c) =>
  c.body(MARK_SVG, 200, {
    "Content-Type": "image/svg+xml",
    "Cache-Control": "public, max-age=86400",
  }),
);

web.get("/og.jpg", (c) =>
  c.body(
    Uint8Array.from(atob(og), (ch) => ch.charCodeAt(0)),
    200,
    {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  ),
);

web.get("/proof/:file", (c) => {
  const name = c.req.param("file").replace(/\.webp$/, "");
  if (!c.req.param("file").endsWith(".webp") || !Object.hasOwn(proof, name)) {
    return c.notFound();
  }
  const body = Uint8Array.from(atob(proof[name]), (ch) => ch.charCodeAt(0));
  return c.body(body, 200, {
    "Content-Type": "image/webp",
    "Cache-Control": "public, max-age=86400",
  });
});

export const wantsMarkdown = (accept: string | undefined) =>
  (accept ?? "").split(",").some((range) => {
    const [type, ...params] = range
      .split(";")
      .map((part) => part.trim().toLowerCase());
    const q = params.find((param) => param.startsWith("q="));
    return type === "text/markdown" && (!q || Number(q.slice(2)) > 0);
  });

const MARKDOWN: Record<string, (origin: string) => string> = {
  "/": landingMarkdown,
  "/terms": () => proseMarkdown(String(terms)),
  "/privacy": () => proseMarkdown(String(privacy)),
};

for (const path of PUBLIC_PATHS) {
  web.get(path, async (c, next) => {
    c.header("Vary", "Accept");
    if (wantsMarkdown(c.req.header("Accept"))) {
      return c.body(MARKDOWN[path](new URL(c.req.url).origin), 200, {
        "Content-Type": "text/markdown; charset=utf-8",
      });
    }
    c.header(
      "Link",
      `<${path}>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap"`,
    );
    await next();
  });
}

web.get("/robots.txt", (c) => c.text(robots(new URL(c.req.url).origin)));

web.get("/sitemap.xml", (c) =>
  c.body(sitemap(new URL(c.req.url).origin), 200, {
    "Content-Type": "application/xml; charset=utf-8",
  }),
);

web.get("/terms", (c) =>
  c.html(page("Terms of Service · Kotohiko", legalSide, terms, "wide")),
);

web.get("/privacy", (c) =>
  c.html(page("Privacy Policy · Kotohiko", legalSide, privacy, "wide")),
);

web.get("/", async (c) => {
  const did = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  if (did && (await findAccount(c.env, did))) {
    return c.redirect("/dashboard");
  }
  return c.html(
    landingPage(
      new URL(c.req.url).origin,
      signupSource(c.req.url, c.req.header("Referer")),
    ),
  );
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signInPage = (error?: string, source?: string, handle?: string) =>
  page(
    "Sign in · Kotohiko",
    html`<span class="pill">Free beta</span><a href="${REPO}">GitHub</a>`,
    html`<h1>Sign in with Bluesky</h1>
      <p class="lead">
        Kotohiko forwards your new X posts to Bluesky. Sign in once, and it
        keeps going on its own.
      </p>
      ${signInForm(error, source, handle)}`,
  );

web.get("/signin", async (c) => {
  const did = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  if (did && (await findAccount(c.env, did))) {
    return c.redirect("/dashboard");
  }
  return c.html(
    signInPage(undefined, signupSource(c.req.url, c.req.header("Referer"))),
  );
});

web.get("/notify", (c) => {
  const route = c.req.query("route") ?? "";
  if (Object.hasOwn(ROUTES, route)) {
    const voted = c.req.query("voted") !== undefined;
    return c.html(
      page(
        `${voted ? "Thanks for your vote" : ROUTES[route]} · Kotohiko`,
        legalSide,
        html`<h1>${voted ? "Thanks for your vote" : ROUTES[route]}</h1>
          <p class="lead">
            ${voted ? `We counted it for ${ROUTES[route]}. ` : ""}Want to hear
            when it opens? Leave your email and we will tell you once.
          </p>
          ${notifyForm(c.env.TURNSTILE_SITE_KEY, true, route)}
          <p class="actions"><a href="/">Skip</a></p>`,
      ),
    );
  }
  return c.html(
    page(
      "Coming next · Kotohiko",
      legalSide,
      html`<h1>Coming next</h1>
        <p class="lead">
          Kotohiko is adding more routes. They will be open source too, so you
          can run your own copy. Which one do you want first? Want another pair
          of networks? <a href="${REPO}/issues/30">Tell us on GitHub</a>.
        </p>
        <form method="post" action="/notify/vote" class="vote">
          ${turnstile(c.env.TURNSTILE_SITE_KEY, "vote")}
          <div class="actions">
            ${Object.entries(ROUTES).map(
              ([value, label]) =>
                html`<button
                  class="secondary"
                  type="submit"
                  name="route"
                  value="${value}"
                >
                  ${label}
                </button>`,
            )}
          </div>
        </form>`,
    ),
  );
});

web.post("/notify/vote", sameOrigin, async (c) => {
  const form = await c.req.formData().catch(() => new FormData());
  const route = String(form.get("route") ?? "");
  if (!Object.hasOwn(ROUTES, route)) {
    return notice(c, "Check the form", "Pick a route.", 400);
  }
  if (
    !(await passesTurnstile(
      c.env,
      String(form.get("cf-turnstile-response") ?? ""),
      c.req.header("CF-Connecting-IP"),
      new URL(c.req.url).hostname,
      "vote",
    ))
  ) {
    return notice(
      c,
      "Check the form",
      "We could not check that you are not a bot. Try again.",
      400,
    );
  }
  await c.env.DB.prepare("INSERT INTO route_votes (route) VALUES (?1)")
    .bind(route)
    .run();
  return c.redirect(`/notify?route=${route}&voted`, 303);
});

web.post("/notify", sameOrigin, async (c) => {
  const form = await c.req.formData().catch(() => new FormData());
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const routes = [...new Set(form.getAll("route").map(String))].filter(
    (value) => Object.hasOwn(ROUTES, value),
  );
  const back = routes.length === 1 ? `/notify?route=${routes[0]}` : "/notify";
  if (email.length > 254 || !EMAIL.test(email) || routes.length === 0) {
    return notice(
      c,
      "Check the form",
      "Pick at least one route and enter a valid email.",
      400,
      back,
    );
  }
  const url = new URL(c.req.url);
  if (
    !(await passesTurnstile(
      c.env,
      String(form.get("cf-turnstile-response") ?? ""),
      c.req.header("CF-Connecting-IP"),
      url.hostname,
    ))
  ) {
    return notice(
      c,
      "Check the form",
      "We could not check that you are not a bot. Try the form again.",
      400,
      back,
    );
  }
  if (!(await signUp(c.env, email, routes, url.origin))) {
    return notice(
      c,
      "We could not send the email",
      "Please try again later.",
      503,
      back,
    );
  }
  return notice(
    c,
    "Check your email",
    "If this address still needs confirming for the routes you picked, we emailed you a link. It works until 7 days after you first left this address. We send at most one email a day, so to add routes after that, try again tomorrow.",
  );
});

const EXPIRED = [
  "This link has expired",
  "It may have been used already, or the address was not confirmed within 7 days. Leave your email on the form again.",
] as const;

web.get("/notify/confirm", async (c) => {
  const token = c.req.query("token") ?? "";
  const routes = token ? await pendingRoutes(c.env, token) : [];
  if (routes.length === 0) return notice(c, ...EXPIRED, 400);
  return c.html(
    page(
      "Kotohiko",
      legalSide,
      html`<h1>Confirm your email</h1>
        <p class="lead">
          Confirm to hear from Kotohiko once when one of these routes opens:
        </p>
        <ul>
          ${routes.map((label) => html`<li>${label}</li>`)}
        </ul>
        <form method="post" action="/notify/confirm" class="actions">
          <input type="hidden" name="token" value="${token}" />
          <button class="primary" type="submit">Confirm</button>
        </form>`,
    ),
  );
});

web.post("/notify/confirm", sameOrigin, async (c) => {
  const form = await c.req.formData().catch(() => new FormData());
  return (await confirm(c.env, String(form.get("token") ?? "")))
    ? notice(
        c,
        "You are on the list",
        "We will email you once when a route you picked opens.",
      )
    : notice(c, ...EXPIRED, 400);
});

const notice = (
  c: Context<Env2>,
  title: string,
  text: string,
  status: 200 | 400 | 503 = 200,
  back = "/notify",
) =>
  c.html(
    page(
      "Kotohiko",
      legalSide,
      html`<h1>${title}</h1>
        <p class="lead">${text}</p>
        <p class="actions"><a href="${back}">Back to the form</a></p>`,
    ),
    status,
  );

web.post("/login", sameOrigin, async (c) => {
  const form = await c.req.formData();
  const handle = String(form.get("handle") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const source = validSource(String(form.get("source") ?? ""));
  let did: string;
  try {
    did = await signIn(c.env, handle, password, source ?? null);
  } catch {
    return c.html(
      signInPage(
        "Bluesky did not accept that handle and app password. Check both and try again.",
        source,
        handle,
      ),
      401,
    );
  }
  await setSignedCookie(c, COOKIE, did, c.env.SESSION_SECRET, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return c.redirect("/dashboard", 303);
});

const requireAccount = createMiddleware<Env2>(async (c, next) => {
  const did = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  const account = did ? await findAccount(c.env, did) : null;
  if (!account) {
    deleteCookie(c, COOKIE, { path: "/" });
    return c.redirect("/", 303);
  }
  c.set("account", account);
  await next();
});

web.get("/dashboard", requireAccount, (c) => dashboard(c));

web.post("/verify-x", sameOrigin, requireAccount, async (c) => {
  const form = await c.req.formData();
  const result = await verifyX(
    c.env,
    c.get("account").id,
    String(form.get("username") ?? ""),
  );
  if (result === "active" || result === "waitlist" || result === "unchanged") {
    return c.redirect("/dashboard", 303);
  }
  return dashboard(c, MESSAGES[result]);
});

web.post("/pause", sameOrigin, requireAccount, async (c) => {
  await pause(c.env, c.get("account").id);
  return c.redirect("/dashboard", 303);
});

web.post("/resume", sameOrigin, requireAccount, async (c) => {
  await resume(c.env, c.get("account").id, Date.now());
  return c.redirect("/dashboard", 303);
});

web.post("/logout", sameOrigin, requireAccount, (c) => {
  deleteCookie(c, COOKIE, { path: "/" });
  return c.redirect("/", 303);
});

web.post("/delete", sameOrigin, requireAccount, async (c) => {
  const form = await c.req.formData();
  if (form.get("confirm") !== "yes") return c.redirect("/dashboard", 303);
  await deleteAccount(c.env, c.get("account").id);
  deleteCookie(c, COOKIE, { path: "/" });
  return c.redirect("/", 303);
});

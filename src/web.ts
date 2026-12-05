import type { Context } from "hono";
import { Hono } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { csrf } from "hono/csrf";
import { createMiddleware } from "hono/factory";
import { html } from "hono/html";
import type { HtmlEscapedString } from "hono/utils/html";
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
import { privacy, terms } from "./legal.ts";

type Env2 = { Bindings: Env; Variables: { account: Account } };

const COOKIE = "session";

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

type Body = HtmlEscapedString | Promise<HtmlEscapedString>;

const REPO = "https://github.com/kotohiko-dev/kotohiko";

const STYLE = html`<style>
  :root {
    color-scheme: dark;
    --bg: #08090a;
    --panel: #0f1011;
    --raised: #141516;
    --line: #1c1d1f;
    --line-strong: #2a2c31;
    --text: #f7f8f8;
    --muted: #8a8f98;
    --faint: #7c8089;
    --accent: #5e6ad2;
    --accent-hover: #4f5bc4;
    --live: #4cb782;
    --wait: #f2c94c;
    --danger: #eb5757;
    --radius: 6px;
  }
  * {
    box-sizing: border-box;
  }
  html {
    background: var(--bg);
    scrollbar-color: var(--line-strong) var(--bg);
  }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    color: var(--text);
    font:
      15px/1.55 system-ui,
      -apple-system,
      "Segoe UI",
      sans-serif;
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    caret-color: var(--accent);
  }
  ::selection {
    background: rgb(94 106 210 / 0.45);
  }
  a {
    color: var(--text);
    text-underline-offset: 3px;
    text-decoration-color: var(--line-strong);
  }
  a:hover {
    text-decoration-color: var(--muted);
  }
  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 24px;
    border-bottom: 1px solid var(--line);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    letter-spacing: -0.01em;
    text-decoration: none;
  }
  .brand svg {
    display: block;
  }
  .bar-side {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 13px;
    color: var(--muted);
  }
  .bar-side a {
    color: var(--muted);
  }
  .bar-side > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  main {
    flex: 1;
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
    padding: 72px 20px 64px;
  }
  main.wide {
    max-width: 600px;
    padding-top: 56px;
  }
  h1 {
    margin: 0;
    font-size: 28px;
    line-height: 1.15;
    font-weight: 600;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }
  h2 {
    margin: 0 0 10px;
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
  }
  p {
    margin: 0;
  }
  .lead {
    margin-top: 12px;
    color: var(--muted);
    max-width: 60ch;
    overflow-wrap: anywhere;
  }
  .lead,
  .help,
  .steps li {
    text-wrap: pretty;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  form {
    margin: 0;
  }
  .fields {
    margin-top: 32px;
    display: grid;
    gap: 16px;
  }
  label {
    display: grid;
    gap: 6px;
    font-size: 13px;
    color: #d0d6e0;
  }
  input[type="text"],
  input[type="password"] {
    width: 100%;
    height: 40px;
    padding: 0 12px;
    font: inherit;
    color: var(--text);
    background: var(--panel);
    border: 1px solid #23252a;
    border-radius: var(--radius);
    transition: border-color 120ms ease-out;
  }
  input::placeholder {
    color: var(--faint);
  }
  input:hover {
    border-color: var(--line-strong);
  }
  input:focus-visible {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgb(94 106 210 / 0.25);
  }
  .prefixed {
    position: relative;
  }
  .prefixed span {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--faint);
    pointer-events: none;
  }
  .prefixed input {
    padding-left: 28px;
  }
  .help {
    font-size: 13px;
    color: var(--muted);
  }
  button {
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    height: 36px;
    padding: 0 14px;
    border-radius: var(--radius);
    cursor: pointer;
    transition:
      background-color 120ms ease-out,
      border-color 120ms ease-out;
  }
  .primary {
    color: #fff;
    background: var(--accent);
    border: 1px solid transparent;
  }
  .primary:hover {
    background: var(--accent-hover);
  }
  .block {
    width: 100%;
    height: 40px;
    margin-top: 8px;
  }
  .secondary {
    color: var(--text);
    background: var(--raised);
    border: 1px solid var(--line-strong);
  }
  .secondary:hover {
    background: #1a1b1d;
    border-color: #383b41;
  }
  .quiet {
    height: 30px;
    padding: 0 10px;
    font-size: 13px;
    color: var(--muted);
    background: transparent;
    border: 1px solid var(--line-strong);
  }
  .quiet:hover {
    color: var(--text);
  }
  .danger {
    color: #fff;
    background: #b93c3c;
    border: 1px solid transparent;
  }
  .danger:hover {
    background: #c94646;
  }
  .alert {
    margin-top: 24px;
    padding: 10px 12px;
    font-size: 14px;
    color: #f2b8b8;
    background: rgb(235 87 87 / 0.08);
    border: 1px solid rgb(235 87 87 / 0.35);
    border-radius: var(--radius);
  }
  .panel {
    margin-top: 24px;
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 48px;
    padding: 10px 16px;
  }
  .row > * {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .row + .row {
    border-top: 1px solid var(--line);
  }
  .row dt,
  .k {
    color: var(--muted);
    font-size: 13px;
  }
  .row dd {
    margin: 0;
    font-weight: 500;
    text-align: right;
  }
  dl {
    margin: 0;
  }
  .route {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .end {
    display: grid;
    min-width: 0;
  }
  .end:first-child {
    flex: none;
  }
  .end .k {
    font-size: 12px;
  }
  .end b {
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .route svg {
    flex: none;
    color: var(--faint);
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 500;
    color: #d0d6e0;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    white-space: nowrap;
  }
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--faint);
  }
  .live .dot {
    background: var(--live);
    box-shadow: 0 0 0 0 rgb(76 183 130 / 0.5);
    animation: pulse 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
  }
  .waiting .dot {
    background: var(--wait);
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgb(76 183 130 / 0.45);
    }
    70%,
    100% {
      box-shadow: 0 0 0 7px rgb(76 183 130 / 0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .live .dot {
      animation: none;
    }
  }
  .steps {
    margin: 24px 0 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }
  .steps li {
    counter-increment: step;
    display: grid;
    grid-template-columns: 24px 1fr;
    gap: 12px;
    padding: 10px 0;
    color: #d0d6e0;
  }
  .steps li + li {
    border-top: 1px solid var(--line);
  }
  .steps li::before {
    content: counter(step);
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    font-size: 12px;
    color: var(--muted);
    border: 1px solid var(--line-strong);
    border-radius: 50%;
  }
  .code {
    display: block;
    margin-top: 10px;
    padding: 12px 14px;
    font:
      500 17px/1.2 ui-monospace,
      "SF Mono",
      Menlo,
      monospace;
    letter-spacing: 0.02em;
    color: var(--text);
    background: var(--bg);
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius);
    user-select: all;
    overflow-wrap: anywhere;
  }
  .actions {
    margin-top: 24px;
    display: flex;
    gap: 8px;
  }
  .account {
    margin-top: 48px;
  }
  details summary {
    cursor: pointer;
    color: var(--muted);
    font-size: 13px;
    list-style: none;
  }
  details summary::-webkit-details-marker {
    display: none;
  }
  details summary:hover {
    color: var(--text);
  }
  details[open] summary {
    color: var(--text);
  }
  .confirm {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
    margin: 12px 0;
    font-size: 13px;
    color: var(--muted);
  }
  .confirm input {
    margin: 3px 0 0;
    accent-color: var(--danger);
  }
  .delete {
    padding: 14px 16px;
    border-top: 1px solid var(--line);
  }
  footer {
    padding: 20px 24px;
    font-size: 12px;
    color: var(--faint);
    border-top: 1px solid var(--line);
  }
  footer a {
    color: var(--faint);
  }
  .prose {
    max-width: 65ch;
  }
  .prose h2 {
    margin: 32px 0 8px;
    font-size: 17px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: -0.01em;
  }
  .prose p,
  .prose li {
    color: #d0d6e0;
    text-wrap: pretty;
  }
  .prose ul {
    margin: 0;
    padding-left: 20px;
  }
  .prose ul + p,
  .prose p + ul {
    margin-top: 12px;
  }
  .prose li + li {
    margin-top: 6px;
  }
  .prose .lead {
    margin-top: 8px;
    color: var(--muted);
  }
  @media (max-width: 480px) {
    .bar {
      padding: 12px 16px;
    }
    .handle {
      display: none;
    }
    main,
    main.wide {
      padding-top: 40px;
    }
    h1 {
      font-size: 24px;
    }
    .row {
      padding: 10px 14px;
    }
  }
</style>`;

const MARK = html`<svg
  width="20"
  height="20"
  viewBox="0 0 20 20"
  fill="none"
  aria-hidden="true"
>
  <rect width="20" height="20" rx="5" fill="#5e6ad2" />
  <path
    d="M6 6.5h4.5M6 10h6.5M6 13.5h3"
    stroke="#fff"
    stroke-width="1.6"
    stroke-linecap="round"
  />
  <path
    d="M13 5.5a5.5 5.5 0 0 1 0 9"
    stroke="#fff"
    stroke-opacity=".55"
    stroke-width="1.4"
    stroke-linecap="round"
  />
</svg>`;

const ARROW = html`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  fill="none"
  aria-hidden="true"
>
  <path
    d="M3 8h10m-4-4 4 4-4 4"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>`;

const alert = (error?: string) =>
  error ? html`<p class="alert" role="alert">${error}</p>` : "";

const page = (title: string, side: Body, body: Body, wide = false) =>
  html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <meta
          name="description"
          content="Kotohiko forwards your X posts to Bluesky automatically. Open source."
        />
        <title>${title}</title>
        ${STYLE}
      </head>
      <body>
        <header class="bar">
          <a class="brand" href="/">${MARK}Kotohiko</a>
          <div class="bar-side">${side}</div>
        </header>
        <main class="${wide ? "wide" : ""}">${body}</main>
        <footer>
          Kotohiko is open source (MIT) ·
          <a href="${REPO}">Source on GitHub</a> ·
          <a href="/terms">Terms</a> ·
          <a href="/privacy">Privacy</a>
        </footer>
      </body>
    </html>`;

const signInPage = (error?: string) =>
  page(
    "Kotohiko · Forward your X posts to Bluesky",
    html`<span>Free beta</span><a href="${REPO}">GitHub</a>`,
    html`<h1>Forward your X posts to Bluesky</h1>
      <p class="lead">
        Sign in once. New posts on X appear on your Bluesky account within 15
        minutes, with threads, images, and videos.
      </p>
      ${alert(error)}
      <form method="post" action="/login">
        <div class="fields">
          <label
            >Bluesky handle
            <input
              type="text"
              name="handle"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              placeholder="you.bsky.social"
              required
          /></label>
          <label
            >Bluesky app password
            <input
              type="password"
              name="password"
              autocomplete="current-password"
              aria-describedby="password-help"
              required
          /></label>
          <p class="help" id="password-help">
            Create one in
            <a href="https://bsky.app/settings/app-passwords"
              >Bluesky settings → App passwords</a
            >. Do not use your main password. Kotohiko stores the app password
            encrypted, and you can revoke it in Bluesky at any time.
          </p>
          <button class="primary block" type="submit">
            Sign in with Bluesky
          </button>
          <p class="help">
            By signing in, you agree to the <a href="/terms">Terms</a> and the
            <a href="/privacy">Privacy Policy</a>.
          </p>
        </div>
      </form>
      <ol class="steps">
        <li>Sign in with a Bluesky app password.</li>
        <li>Prove your X account with a code in your bio.</li>
        <li>New public posts appear on Bluesky within 15 minutes.</li>
      </ol>
      <p class="help" style="margin-top: 16px">
        Kotohiko is in a free beta with a limited number of spots. When it is
        full, you join a waitlist.
      </p>`,
  );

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
          New posts by @${account.x_username} on X appear on Bluesky as
          @${account.bsky_handle} within 15 minutes.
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
      true,
    ),
  );
}

export const web = new Hono<Env2>();

const sameOrigin = csrf();

const legalSide = html`<a href="/">Sign in</a><a href="${REPO}">GitHub</a>`;

web.get("/terms", (c) =>
  c.html(page("Terms of Service · Kotohiko", legalSide, terms, true)),
);

web.get("/privacy", (c) =>
  c.html(page("Privacy Policy · Kotohiko", legalSide, privacy, true)),
);

web.get("/", async (c) => {
  const did = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  if (did && (await findAccount(c.env, did))) {
    return c.redirect("/dashboard");
  }
  return c.html(signInPage());
});

web.post("/login", sameOrigin, async (c) => {
  const form = await c.req.formData();
  const handle = String(form.get("handle") ?? "").trim();
  const password = String(form.get("password") ?? "");
  let did: string;
  try {
    did = await signIn(c.env, handle, password);
  } catch {
    return c.html(
      signInPage(
        "Bluesky did not accept that handle and app password. Check both and try again.",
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

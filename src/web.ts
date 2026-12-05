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

type Env2 = { Bindings: Env; Variables: { account: Account } };

const COOKIE = "session";

const MESSAGES: Record<Exclude<VerifyResult, "active" | "waitlist">, string> = {
  invalid_username: "Enter your X username, without @.",
  not_found: "That X account was not found.",
  protected:
    "That X account is protected. Kotohiko can only read public accounts.",
  code_missing:
    "The code is not in that account's bio yet. Save your bio on X and try again.",
  taken: "That X account is already connected to another Bluesky account.",
};

type Body = HtmlEscapedString | Promise<HtmlEscapedString>;

const page = (title: string, body: Body) => html`<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>${title}</title>
      <style>
        body {
          font-family: system-ui, sans-serif;
          max-width: 36rem;
          margin: 3rem auto;
          padding: 0 1rem;
          line-height: 1.6;
          color-scheme: light dark;
        }
        label {
          display: block;
          margin-top: 1rem;
        }
        input[type="text"],
        input[type="password"] {
          width: 100%;
          padding: 0.5rem;
          font: inherit;
          box-sizing: border-box;
        }
        button {
          margin-top: 1rem;
          padding: 0.5rem 1rem;
          font: inherit;
        }
        .error {
          color: #c00;
        }
        code {
          font-size: 1.1em;
        }
        form.inline {
          display: inline;
        }
      </style>
    </head>
    <body>
      ${body}
    </body>
  </html>`;

const signInPage = (error?: string) =>
  page(
    "Kotohiko",
    html`<h1>Kotohiko</h1>
      <p>Your posts on X, echoed to Bluesky automatically.</p>
      <p>
        Kotohiko is in a free beta with a limited number of spots. When it is
        full, you join a waitlist.
      </p>
      ${error ? html`<p class="error" role="alert">${error}</p>` : ""}
      <form method="post" action="/login">
        <label
          >Bluesky handle
          <input
            type="text"
            name="handle"
            autocomplete="username"
            placeholder="you.bsky.social"
            required
        /></label>
        <label
          >Bluesky app password
          <input
            type="password"
            name="password"
            autocomplete="current-password"
            required
        /></label>
        <p>
          Create an app password in
          <a href="https://bsky.app/settings/app-passwords"
            >Bluesky settings → App passwords</a
          >. Do not use your main password. Kotohiko stores the app password
          encrypted, and you can revoke it in Bluesky at any time.
        </p>
        <button type="submit">Sign in with Bluesky</button>
      </form>`,
  );

async function dashboard(c: Context<Env2>, error?: string) {
  const account = c.get("account");
  const env = c.env;
  let main: Body;
  switch (account.status) {
    case "pending_x": {
      const code = await verificationCode(env, account.id);
      main = html`<h2>Connect your X account</h2>
        <ol>
          <li>Add <code>${code}</code> anywhere in your X bio and save it.</li>
          <li>Enter your X username below.</li>
          <li>After it is verified, you can remove the code from your bio.</li>
        </ol>
        <p>Your X account must be public.</p>
        ${error ? html`<p class="error" role="alert">${error}</p>` : ""}
        <form method="post" action="/verify-x">
          <label
            >X username
            <input type="text" name="username" placeholder="you" required
          /></label>
          <button type="submit">Verify</button>
        </form>`;
      break;
    }
    case "waitlist":
      main = html`<h2>You are on the waitlist</h2>
        <p>
          Position ${await waitlistPosition(env, account.id)}. Forwarding starts
          automatically when a spot opens. Check back here.
        </p>`;
      break;
    case "active":
      main = html`<h2>Forwarding is on</h2>
        <p>
          New posts by @${account.x_username} on X appear on Bluesky as
          @${account.bsky_handle} within 15 minutes.
          ${(await forwardedCount(env, account.id)) ?? 0} posts forwarded so
          far.
        </p>
        <form method="post" action="/pause">
          <button type="submit">Pause</button>
        </form>`;
      break;
    case "paused":
      main = html`<h2>Forwarding is paused</h2>
        <p>
          When you resume, posts made while paused are not forwarded. Kotohiko
          starts again from new posts.
        </p>
        <form method="post" action="/resume">
          <button type="submit">Resume</button>
        </form>`;
      break;
  }
  return c.html(
    page(
      "Kotohiko",
      html`<h1>Kotohiko</h1>
        <p>Signed in as @${account.bsky_handle}.</p>
        ${main}
        <h2>Account</h2>
        <form method="post" action="/logout" class="inline">
          <button type="submit">Sign out</button>
        </form>
        <form method="post" action="/delete">
          <label
            ><input type="checkbox" name="confirm" value="yes" required /> Delete
            my account, my stored app password, and my forwarding history. Posts
            already on Bluesky stay there.</label
          >
          <button type="submit">Delete account</button>
        </form>`,
    ),
  );
}

export const web = new Hono<Env2>();

const sameOrigin = csrf();

web.get("/", async (c) => {
  const id = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  if (id && (await findAccount(c.env, Number(id)))) {
    return c.redirect("/dashboard");
  }
  return c.html(signInPage());
});

web.post("/login", sameOrigin, async (c) => {
  const form = await c.req.formData();
  const handle = String(form.get("handle") ?? "").trim();
  const password = String(form.get("password") ?? "");
  let id: number;
  try {
    id = await signIn(c.env, handle, password);
  } catch {
    return c.html(
      signInPage(
        "Bluesky did not accept that handle and app password. Check both and try again.",
      ),
      401,
    );
  }
  await setSignedCookie(c, COOKIE, String(id), c.env.SESSION_SECRET, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return c.redirect("/dashboard", 303);
});

const requireAccount = createMiddleware<Env2>(async (c, next) => {
  const id = await getSignedCookie(c, c.env.SESSION_SECRET, COOKIE);
  const account = id ? await findAccount(c.env, Number(id)) : null;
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
    Date.now(),
  );
  if (result === "active" || result === "waitlist") {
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

import { html } from "hono/html";
import { ARROW, alert, page, REPO } from "./layout.ts";

export const ROUTES: Record<string, string> = {
  "instagram-tiktok": "Instagram Reels to TikTok",
  "x-threads": "X to Threads",
  "x-mastodon": "X to Mastodon",
};

export const turnstile = (siteKey: string | undefined, action: string) =>
  siteKey
    ? html`<div
          class="cf-turnstile"
          data-sitekey="${siteKey}"
          data-action="${action}"
        ></div>
        <script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          async
          defer
        ></script>`
    : "";

export const notifyForm = (
  siteKey?: string,
  primary = false,
  route?: string,
) => html`<form method="post" action="/notify" class="notify" id="notify">
  <div class="fields">
    ${
      route
        ? html`<input type="hidden" name="route" value="${route}" />`
        : html`<fieldset>
            <legend>Routes</legend>
            ${Object.entries(ROUTES).map(
              ([value, label]) =>
                html`<label class="confirm"
                  ><input type="checkbox" name="route" value="${value}" />
                  ${label}</label
                >`,
            )}
          </fieldset>`
    }
    <label
      >Email
      <input type="email" name="email" autocomplete="email" required
    /></label>
    ${turnstile(siteKey, "notify")}
    <button class="${primary ? "primary" : "secondary"} block" type="submit">
      Notify me
    </button>
    <p class="help">
      We email you a link to confirm. We use your email only for this, then
      delete it. See the
      <a href="/privacy">Privacy Policy</a>.
    </p>
  </div>
</form>`;

export const signInForm = (
  error?: string,
  source?: string,
  handle?: string,
) => html`<form
  method="post"
  action="/login"
  class="hero-form"
  id="signin"
>
  ${alert(error)}
  ${source ? html`<input type="hidden" name="source" value="${source}" />` : ""}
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
        value="${handle ?? ""}"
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
    <button class="primary block" type="submit">Sign in with Bluesky</button>
    <p class="help">
      Free beta with a limited number of spots. When it is full, you join a
      waitlist. By signing in, you agree to the <a href="/terms">Terms</a> and
      the <a href="/privacy">Privacy Policy</a>.
    </p>
  </div>
</form>`;

const dashboard = html`<figure class="demo">
  <div class="panel">
    <div class="row head">
      <span class="demo-title">Forwarding is on</span>
      <span class="pill live"><span class="dot"></span>Live</span>
    </div>
    <div class="row">
      <div class="route">
        <div class="end"><span class="k">X</span><b>@you</b></div>
        ${ARROW}
        <div class="end">
          <span class="k">Bluesky</span><b>@you.bsky.social</b>
        </div>
      </div>
    </div>
    <dl class="row">
      <dt>Posts forwarded so far</dt>
      <dd>128</dd>
    </dl>
    <dl class="row">
      <dt>Checks for new posts</dt>
      <dd>Every 15 minutes</dd>
    </dl>
  </div>
  <figcaption class="demo-note">Your dashboard, with example values.</figcaption>
</figure>`;

const proofPair = html`<figure class="proof">
  <input
    type="radio"
    name="front"
    id="front-x"
    aria-label="Show the post on X in front"
  />
  <input
    type="radio"
    name="front"
    id="front-bluesky"
    aria-label="Show the post on Bluesky in front"
    checked
  />
  <figure class="plate from">
    <figcaption>On X · 12:29 AM</figcaption>
    <label for="front-x"><img
      src="/proof/x.webp"
      width="640"
      height="532"
      alt="A post on X: Here's the breakdown, with an architecture diagram of Kotohiko"
      loading="eager"
    /></label>
  </figure>
  <figure class="plate to">
    <label for="front-bluesky"><img
      src="/proof/bluesky.webp"
      width="640"
      height="509"
      alt="The same post on Bluesky, with the same text and image, posted one minute later"
      loading="eager"
    /></label>
    <figcaption>On Bluesky · 12:30 AM, forwarded by Kotohiko</figcaption>
  </figure>
</figure>`;

export const signInPath = (source?: string) =>
  source ? `/signin?ref=${encodeURIComponent(source)}` : "/signin";

export const landingPage = (origin: string, source?: string) =>
  page(
    "Kotohiko · Forward your X posts to Bluesky",
    html`<span class="pill">Free beta</span><a href="${REPO}">GitHub</a
      ><a href="${signInPath(source)}">Sign in</a>`,
    html`<section class="hero">
        <div class="hero-head">
          <h1 class="display">Post on X.<br />It's on Bluesky too.</h1>
          <p class="lead">
            Kotohiko checks X every 15 minutes and forwards your new posts to
            Bluesky, with threads, images, videos, and link cards.
          </p>
        </div>
        ${proofPair}
        <div class="hero-form">
          <div class="fields">
            <a class="primary button-link" href="${signInPath(source)}"
              >Sign in with Bluesky</a
            >
            <p class="help">
              Free beta with a limited number of spots. When it is full, you
              join a waitlist.
            </p>
          </div>
        </div>
      </section>

      <section class="band" aria-labelledby="carry-heading">
        <h2 class="section-title" id="carry-heading">What carries over</h2>
        <div class="columns">
          <div>
            <h3>Forwarded as they are</h3>
            <ul class="ticks">
              <li>Text and links</li>
              <li>Threads, kept as threads</li>
              <li>Images, videos, and GIFs</li>
              <li>A link card for the first link, when there is no media</li>
            </ul>
          </div>
          <div>
            <h3>Not forwarded</h3>
            <ul class="ticks muted">
              <li>Reposts and quotes</li>
              <li>Replies to other people</li>
              <li>Posts from before you signed up</li>
              <li>
                Videos over 3 minutes, or that Bluesky cannot process, become a
                link to the post on X
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section class="band" aria-labelledby="how-heading">
        <h2 class="section-title" id="how-heading">How it works</h2>
        <div class="columns">
          <ol class="steps wide-steps">
            <li>Sign in with a Bluesky app password.</li>
            <li>Prove your X account with a code in your bio.</li>
            <li>
              Post on X as usual. Kotohiko checks every 15 minutes and forwards
              new public posts to Bluesky.
            </li>
          </ol>
          ${dashboard}
        </div>
      </section>

      <section class="band" aria-labelledby="trust-heading">
        <h2 class="section-title" id="trust-heading">Your accounts stay yours</h2>
        <div class="columns">
          <p>
            Kotohiko never asks for your X password or your main Bluesky
            password. It stores your Bluesky app password encrypted, and you
            can revoke it in Bluesky at any time. Pause or delete your account
            on your dashboard whenever you like.
            <a href="/privacy">What we store</a>
          </p>
          <p>
            Kotohiko is open source under the MIT license. Read the code, or run
            your own copy on Cloudflare.
            <a href="${REPO}">Source on GitHub</a> ·
            <a href="${REPO}#deploy-your-own">Deploy your own</a>
          </p>
        </div>
      </section>

      <section class="band" aria-labelledby="next-heading">
        <h2 class="section-title" id="next-heading">Coming next</h2>
        <div class="columns">
          <p>
            Kotohiko is adding more routes. They will be open source too, so you
            can run your own copy. Leave your email to hear once when
            a route you pick opens. Want another pair of networks?
            <a href="${REPO}/issues/30">Tell us on GitHub</a>.
          </p>
          <p>
            <a class="secondary button-link" href="/notify">Get notified</a>
          </p>
        </div>
      </section>

      <section class="band closing">
        <h2 class="section-title">Start forwarding</h2>
        <p class="lead">One sign-in, then nothing to do.</p>
        <a class="primary button-link" href="${signInPath(source)}"
          >Sign in with Bluesky</a
        >
      </section>`,
    "landing",
    origin,
    true,
  );

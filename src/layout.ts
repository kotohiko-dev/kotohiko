import { html, raw } from "hono/html";
import type { HtmlEscapedString } from "hono/utils/html";

export type Body = HtmlEscapedString | Promise<HtmlEscapedString>;

export const REPO = "https://github.com/kotohiko-dev/kotohiko";

export const STYLE = html`<style>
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
  .brand img {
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
  input[type="password"],
  input[type="email"] {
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
  .account > p {
    color: var(--muted);
    font-size: 14px;
  }
  .account .notify .fields {
    margin-top: 20px;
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
  .vote {
    margin: 24px 0 32px;
  }
  .vote .actions {
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .notify fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    display: grid;
    gap: 12px;
  }
  .notify legend {
    padding: 0;
    margin-bottom: 12px;
    font-size: 13px;
    color: #d0d6e0;
  }
  .notify .confirm {
    margin: 0;
    align-items: center;
    font-size: 14px;
    color: #d0d6e0;
  }
  .notify .confirm input {
    accent-color: var(--accent);
  }
  .delete {
    padding: 14px 16px;
    border-top: 1px solid var(--line);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 24px;
    padding: 20px 24px;
    font-size: 12px;
    color: var(--faint);
    border-top: 1px solid var(--line);
  }
  footer a {
    color: var(--faint);
  }
  footer .badge {
    display: block;
  }
  main.landing {
    max-width: 1180px;
    padding: 72px 32px 32px;
  }
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 600px);
    grid-template-areas:
      "head proof"
      "form proof";
    grid-template-rows: auto 1fr;
    column-gap: 72px;
    align-items: start;
  }
  .hero-head {
    grid-area: head;
  }
  .hero .proof {
    grid-area: proof;
  }
  .hero-form {
    grid-area: form;
    max-width: 400px;
  }
  .display {
    font-size: clamp(36px, 5vw, 56px);
    line-height: 1.04;
    letter-spacing: -0.035em;
  }
  .hero .lead {
    font-size: 17px;
    max-width: 44ch;
  }
  .hero-form .fields {
    margin-top: 28px;
  }
  .proof {
    margin: 0;
  }
  .plate {
    width: 76%;
    margin: 0;
  }
  .plate {
    position: relative;
    transition:
      transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 420ms cubic-bezier(0.22, 1, 0.36, 1),
      z-index 0s linear 140ms;
  }
  .plate.to {
    z-index: 1;
    margin: -20% 0 0 auto;
  }
  .plate label {
    display: block;
  }
  .proof:not(:has(input:focus-visible)):has(.from:hover) .from,
  .proof:has(#front-x:checked) .from {
    z-index: 2;
    transform: translate(-6px, -6px);
  }
  .proof:not(:has(input:focus-visible)):has(.from:hover) .to,
  .proof:has(#front-x:checked) .to {
    transform: translate(10px, 10px);
    opacity: 0.6;
  }
  .proof > input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .proof:has(#front-x:focus-visible) .from img,
  .proof:has(#front-bluesky:focus-visible) .to img {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .plate {
      transition: none;
    }
  }
  .plate img {
    display: block;
    width: 100%;
    height: auto;
    border: 1px solid var(--line-strong);
    border-radius: 10px;
    background: #000;
  }
  .plate img {
    outline: 8px solid var(--bg);
  }
  .plate figcaption,
  .demo-note {
    font-size: 12px;
    color: var(--faint);
  }
  .plate.from figcaption {
    margin-bottom: 8px;
  }
  .plate.to figcaption {
    margin-top: 8px;
    text-align: right;
  }
  .demo {
    margin: 0;
  }
  .demo .panel {
    margin-top: 0;
  }
  .demo-title {
    font-weight: 600;
  }
  .demo-note {
    margin-top: 10px;
  }
  .band {
    margin-top: 96px;
    padding-top: 40px;
    border-top: 1px solid var(--line);
  }
  .section-title {
    margin: 0 0 24px;
    font-size: 24px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: -0.02em;
  }
  .columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
  }
  .columns p {
    color: #d0d6e0;
    max-width: 60ch;
    text-wrap: pretty;
  }
  .columns h3 {
    margin: 0 0 12px;
    font-size: 15px;
    font-weight: 600;
  }
  .ticks {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ticks li {
    padding: 9px 0;
    border-top: 1px solid var(--line);
    color: #d0d6e0;
    text-wrap: pretty;
  }
  .ticks.muted li {
    color: var(--muted);
  }
  .wide-steps {
    margin-top: 0;
  }
  .closing {
    padding-bottom: 48px;
  }
  .closing .lead {
    margin: 0 0 20px;
  }
  .button-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    padding: 0 16px;
    border-radius: var(--radius);
    font-size: 14px;
    font-weight: 500;
    text-decoration: none;
  }
  @media (max-width: 900px) {
    .hero {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: "head" "proof" "form";
      row-gap: 32px;
    }
    .columns {
      grid-template-columns: 1fr;
      gap: 40px;
    }
    main.landing {
      padding: 40px 20px 24px;
    }
    .band {
      margin-top: 64px;
    }
    .plate {
      width: 84%;
    }
    .plate.to {
      margin-top: -24%;
    }
  }
  @media (max-width: 600px) {
    .hero {
      row-gap: 24px;
    }
    .plate img {
      aspect-ratio: 16 / 9;
      object-fit: cover;
      object-position: top;
    }
    .plate.to {
      margin-top: -14%;
    }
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

export const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none"><title>Kotohiko</title><rect width="64" height="64" rx="15" fill="#5e6ad2"/><circle cx="14" cy="32" r="4.5" fill="#fff"/><path d="M22 23a12 12 0 0 1 0 18" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M42 23a12 12 0 0 0 0 18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="32" r="4.5" fill="#fff" fill-opacity=".5"/></svg>`;

export const MARK = html`<img
  src="/favicon.svg"
  width="20"
  height="20"
  alt=""
/>`;

export const ARROW = html`<svg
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

export const alert = (error?: string) =>
  error ? html`<p class="alert" role="alert">${error}</p>` : "";

const social = (title: string, origin: string) =>
  html`<link rel="canonical" href="${origin}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Kotohiko" />
    <meta property="og:title" content="${title}" />
    <meta
      property="og:description"
      content="Kotohiko checks X every 15 minutes and forwards your new posts to Bluesky. Free and open source."
    />
    <meta property="og:url" content="${origin}/" />
    <meta property="og:image" content="${origin}/og.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
      ${raw(
        JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Kotohiko",
          url: `${origin}/`,
          description:
            "Checks X every 15 minutes and forwards your new posts to Bluesky, with threads, images, videos, and link cards.",
          applicationCategory: "SocialNetworkingApplication",
          operatingSystem: "Web",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          license: "https://opensource.org/license/mit",
          sameAs: [REPO],
        }).replaceAll("<", "\\u003c"),
      )}
    </script>`;

const DEVHUNT_BADGE = html`<a
  class="badge"
  href="https://devhunt.org/tool/kotohiko"
  title="Kotohiko on DevHunt"
  ><img
    src="https://devhunt.org/badge/kotohiko.svg"
    alt="Kotohiko - Featured on DevHunt"
    width="220"
    height="54"
    loading="lazy"
    referrerpolicy="no-referrer"
/></a>`;

export const page = (
  title: string,
  side: Body,
  body: Body,
  width: "" | "wide" | "landing" = "",
  origin?: string,
  badge = false,
) =>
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
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${origin ? social(title, origin) : ""}
        ${STYLE}
      </head>
      <body>
        <header class="bar">
          <a class="brand" href="/">${MARK}Kotohiko</a>
          <div class="bar-side">${side}</div>
        </header>
        <main class="${width}">${body}</main>
        <footer>
          <span>
            Kotohiko is open source (MIT) ·
            <a href="${REPO}">Source on GitHub</a> ·
            <a href="/terms">Terms</a> ·
            <a href="/privacy">Privacy</a>
          </span>
          ${badge ? DEVHUNT_BADGE : ""}
        </footer>
      </body>
    </html>`;

import { html } from "hono/html";

export const UPDATED = "December 6, 2026";

const REPO = "https://github.com/kotohiko-dev/kotohiko";

export const terms = html`<article class="prose">
  <h1>Terms of Service</h1>
  <p class="lead">Last updated: ${UPDATED}</p>

  <h2>What Kotohiko is</h2>
  <p>
    Kotohiko is an open-source service that copies your own new public posts on
    X to your Bluesky account. This hosted version is a free beta run by the
    maintainer of the
    <a href="${REPO}">Kotohiko project</a>.
  </p>

  <h2>Your account</h2>
  <ul>
    <li>
      You may only connect an X account and a Bluesky account that you control.
    </li>
    <li>
      You sign in with a Bluesky app password. You can revoke it in Bluesky at
      any time, which stops forwarding.
    </li>
    <li>
      You are responsible for the posts Kotohiko copies, in the same way as if
      you had posted them yourself. Follow the rules of X and Bluesky.
    </li>
  </ul>

  <h2>The free beta</h2>
  <ul>
    <li>
      The beta is free and has a limited number of spots. When it is full, new
      accounts join a waitlist.
    </li>
    <li>
      The service is provided as is, without warranty. Posts can be delayed,
      skipped, or forwarded differently from the original, for example when a
      video is too long for Bluesky.
    </li>
    <li>
      The beta may change, pause, or end at any time. We will try to give
      notice on the project page on GitHub.
    </li>
    <li>
      We may remove accounts that abuse the service or break these terms.
    </li>
  </ul>

  <h2>Limitation of liability</h2>
  <p>
    To the extent the law allows, the maintainer is not liable for any loss
    caused by using or not being able to use Kotohiko, including missing,
    delayed, or duplicated posts.
  </p>

  <h2>Leaving</h2>
  <p>
    You can delete your account at any time on your dashboard. This removes
    your stored app password and your forwarding history. Posts already on
    Bluesky stay there; delete them in Bluesky if you want them gone.
  </p>

  <h2>Changes and contact</h2>
  <p>
    We may update these terms. The date above shows the latest version. For
    questions, open an issue on <a href="${REPO}/issues">GitHub</a>.
  </p>
</article>`;

export const privacy = html`<article class="prose">
  <h1>Privacy Policy</h1>
  <p class="lead">Last updated: ${UPDATED}</p>

  <h2>What we store</h2>
  <ul>
    <li>
      Your Bluesky account identifier (DID) and handle, to sign you in and post
      for you.
    </li>
    <li>
      Your Bluesky app password, encrypted with AES-GCM. It is decrypted only to
      post to Bluesky for you. We never ask for your X password or your main
      Bluesky password.
    </li>
    <li>Your X user ID and username, to find your new posts.</li>
    <li>
      For each forwarded post, the X post ID and the address of the Bluesky
      post, so each post is forwarded once and threads stay together.
    </li>
    <li>
      Your forwarding status (active, paused, or waiting) and the ID of the
      last X post that was checked.
    </li>
  </ul>
  <p>
    We do not keep the text, images, or videos of your posts. On their way from
    X to Bluesky, the text and media links of new posts wait in a Cloudflare
    queue until they are forwarded, usually for a few minutes. Messages that
    cannot be processed are dropped after at most 4 days.
  </p>

  <h2>Cookies</h2>
  <p>
    Kotohiko uses one cookie to keep you signed in. It is signed, cannot be read
    by scripts on the page, and lasts 30 days. There are no analytics or
    advertising cookies.
  </p>

  <h2>Services we use</h2>
  <ul>
    <li>
      <b>Cloudflare</b> runs the service and stores the data above (Cloudflare
      Workers and D1), holds new posts briefly in a queue (Cloudflare Queues),
      and keeps request logs.
    </li>
    <li>
      <b>SocialData</b> reads your public posts on X for us. It receives your X
      username and user ID.
    </li>
    <li>
      <b>Bluesky</b> receives the posts we forward, using your app password.
    </li>
  </ul>
  <p>
    These services may process data in other countries, including the United
    States. We do not sell your data or share it with anyone else.
  </p>

  <h2>How long we keep it</h2>
  <p>
    We keep your data while your account exists. When you delete your account
    on the dashboard, we delete your stored app password, your account record,
    and your forwarding history right away. Cloudflare keeps database backups
    for up to 30 days, after which the deleted data is gone from them too.
  </p>

  <h2>Your choices</h2>
  <ul>
    <li>Pause forwarding at any time on your dashboard.</li>
    <li>Revoke the app password in Bluesky to stop all access at once.</li>
    <li>Delete your account to remove your data.</li>
  </ul>

  <h2>Contact</h2>
  <p>
    For questions or requests about your data, open an issue on
    <a href="${REPO}/issues">GitHub</a>. Report security problems privately
    through
    <a href="${REPO}/security/advisories/new">GitHub security advisories</a>.
  </p>
</article>`;

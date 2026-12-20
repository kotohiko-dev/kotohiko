import { html } from "hono/html";

export const UPDATED = "December 7, 2026";

export const PRIVACY_UPDATED = "December 20, 2026";

const REPO = "https://github.com/kotohiko-dev/kotohiko";

const EMAIL = "privacy@kotohiko.com";

export const terms = html`<article class="prose">
  <h1>Terms of Service</h1>
  <p class="lead">Last updated: ${UPDATED}</p>

  <h2>What Kotohiko is</h2>
  <p>
    Kotohiko is an open-source service that copies your own new public posts on
    X to your Bluesky account. This hosted version is a free beta run by the
    maintainer of the
    <a href="${REPO}">Kotohiko project</a>. Kotohiko is not affiliated
    with or endorsed by X Corp. or Bluesky Social, PBC.
  </p>

  <h2>Your account</h2>
  <ul>
    <li>
      You must be old enough to use both X and Bluesky where you live.
    </li>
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
      notice on the project page on GitHub. If the beta ends, we delete all
      stored data right away. After that, database backups expire within 30
      days, request logs within 7 days, and queued messages within 4 days.
    </li>
    <li>
      We may remove accounts that abuse the service or break these terms.
    </li>
  </ul>

  <h2>Limitation of liability</h2>
  <p>
    For loss caused by using or not being able to use Kotohiko, including
    missing, delayed, or duplicated posts, the maintainer is liable in full
    only for loss caused by the maintainer's intent or gross negligence. For
    loss caused by the maintainer's ordinary negligence, the maintainer is
    liable only for direct and ordinary damages. Otherwise, the maintainer is
    not liable.
  </p>

  <h2>Leaving</h2>
  <p>
    You can delete your account at any time on your dashboard. This removes
    your stored app password and your forwarding history. Posts already on
    Bluesky stay there; delete them in Bluesky if you want them gone.
  </p>

  <h2>Changes</h2>
  <p>
    We may update these terms. Before a change takes effect, we announce what
    changes and when on this page and on the project page on GitHub. The date
    above shows the latest version.
  </p>

  <h2>Governing law</h2>
  <p>
    These terms are governed by the laws of Japan. The district court with
    jurisdiction over the maintainer's address has exclusive jurisdiction as
    the court of first instance.
  </p>

  <h2>Contact</h2>
  <p>
    For questions, open an issue on <a href="${REPO}/issues">GitHub</a>. For
    anything private, email <a href="mailto:${EMAIL}">${EMAIL}</a>.
  </p>
</article>`;

export const privacy = html`<article class="prose">
  <h1>Privacy Policy</h1>
  <p class="lead">Last updated: ${PRIVACY_UPDATED}</p>

  <h2>Who we are</h2>
  <p>
    The hosted beta of Kotohiko is run by the maintainer of the project.
    We give the maintainer's name and address without delay on a legitimate
    request to <a href="mailto:${EMAIL}">${EMAIL}</a>.
  </p>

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
    <li>
      Where you came from when you signed up: the site that linked to Kotohiko,
      such as news.ycombinator.com, or a short tag in the link. We use it only
      to count which places bring new users.
    </li>
    <li>
      If you ask to hear about new routes on the home page, your email address,
      the routes you picked, when we last sent you a confirmation email, and
      whether you confirmed. Until you confirm, we also keep a random code for
      the confirmation link. You do not need an account for this.
    </li>
    <li>
      If you vote for a new route without leaving an email, only the route and
      the time of the vote. Nothing in it identifies you.
    </li>
  </ul>
  <p>
    We do not keep the text, images, or videos of your posts. On their way from
    X to Bluesky, the text and media links of new posts wait in a Cloudflare
    queue until they are forwarded, usually for a few minutes. Messages that
    cannot be processed are dropped after at most 4 days.
  </p>
  <p>
    Cloudflare also records requests to the service, including your IP
    address, approximate country, and browser details, in logs that are kept
    for up to 7 days. We use them only to find and fix
    problems and to protect the service.
  </p>

  <h2>Why we use it</h2>
  <p>
    We use this data only to provide the forwarding you sign up for, which is
    our legal basis for processing it, and to keep the service secure. We
    also count where new users come from and how many people visit, to see
    which places to tell about Kotohiko. We use an email address you leave for
    new routes only to tell you once when a route you picked opens, with your
    consent as the legal basis. We do not use any of it for
    advertising or profiling.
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
      <b>Cloudflare, Inc.</b> (United States) runs the service and stores the
      data above (Cloudflare Workers and D1), holds new posts briefly in a
      queue (Cloudflare Queues), and keeps request logs. Its Web Analytics
      counts visits to our public pages, not the sign-in page or your
      dashboard, without cookies: your browser sends the page
      address, the site that linked to it, and browser and timing details, and
      Cloudflare reports them to us only as totals. When you vote for a new
      route or leave your email for one, Cloudflare Turnstile checks that you
      are not a bot: it runs small
      checks in your browser and sends Cloudflare signals about the browser,
      not what you type in the form.
    </li>
    <li>
      <b>SocialData</b> (United Kingdom; its privacy policy names Appstream
      Ltd and UK law) reads your public posts on X for us. It receives your X
      username and user ID.
    </li>
    <li>
      <b>Resend</b> (Plus Five Five, Inc., which processes data in the United
      States) sends the email that asks you to confirm your address and the
      email about new routes. It receives your email address and the text of
      those emails.
    </li>
    <li>
      <b>Bluesky Social, PBC</b> (United States) receives the posts we forward,
      using your app password.
    </li>
    <li>
      <b>DevHunt</b> serves the badge at the bottom of the home page. When you
      open the home page, your browser loads the badge image from DevHunt,
      which receives your IP address and browser details. No other page loads
      it.
    </li>
  </ul>
  <p>
    These services may process data outside your country.
    Japan's Personal Information Protection Commission publishes information
    on the privacy laws of other countries. We use these services only for the
    purposes above, and we tell you more about how they protect your data on
    request. We do not sell your data or share it with anyone else.
  </p>

  <h2>How we protect it</h2>
  <p>
    Your browser connects to Kotohiko over HTTPS, and Kotohiko sends your data
    to SocialData, Bluesky, and Resend over HTTPS. App passwords are encrypted, and only the
    maintainer has access to the stored data. If a data breach puts your data at
    risk, we tell you and the authorities as the law requires.
  </p>

  <h2>How long we keep it</h2>
  <p>
    We keep your data while your account exists. When you delete your account
    on the dashboard, we delete your stored app password, your account record,
    and your forwarding history right away. Cloudflare keeps database backups
    for up to 30 days, after which the deleted data is gone from them too. If
    the beta ends, we delete all stored data right away. After that, database
    backups expire within 30 days, request logs within 7 days, and queued
    messages within 4 days.
  </p>
  <p>
    We delete an email address left for new routes if you do not confirm it
    within 7 days of leaving it, even if you ask for the email again, once we have told you about every route you picked, or right
    away when you ask us to.
  </p>

  <h2>Your rights</h2>
  <ul>
    <li>Pause forwarding at any time on your dashboard.</li>
    <li>Revoke the app password in Bluesky to stop all access at once.</li>
    <li>Delete your account to remove your data.</li>
    <li>
      Ask us for a copy of your data, or to correct it, delete it, or stop
      using it, by emailing <a href="mailto:${EMAIL}">${EMAIL}</a>. We reply
      within 30 days.
    </li>
    <li>
      Complain to a data protection authority, such as Japan's Personal
      Information Protection Commission or the authority where you live.
    </li>
  </ul>

  <h2>Changes</h2>
  <p>
    We may update this policy. The date above shows the latest version, and we
    announce important changes on the project page on GitHub.
  </p>

  <h2>Contact</h2>
  <p>
    For questions or requests about your data, email
    <a href="mailto:${EMAIL}">${EMAIL}</a>. Report security problems privately
    through
    <a href="${REPO}/security/advisories/new">GitHub security advisories</a>.
  </p>
</article>`;

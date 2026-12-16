<img src="docs/brand/mark.svg" width="64" height="64" alt="Kotohiko mark">

# Kotohiko

Forwards your own posts on X to Bluesky automatically. Use the free hosted beta at [kotohiko.com](https://kotohiko.com), or run your own copy on Cloudflare Workers.

<a href="https://www.producthunt.com/products/kotohiko?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-kotohiko" target="_blank" rel="noopener noreferrer"><img alt="Kotohiko - Forward your X posts to Bluesky, threads and media included | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1357100&amp;theme=light&amp;t=1797059553019"></a> <a href="https://devhunt.org/tool/kotohiko" target="_blank" rel="noopener noreferrer" title="Kotohiko on DevHunt"><img src="https://devhunt.org/badge/kotohiko.svg" alt="Kotohiko - Featured on DevHunt" width="220" height="54"></a>

The name comes from Japanese: _koto_ (言) means "words", and _hiko_ (彦) comes from _yamabiko_ (山彦), the spirit of the mountains that sends your voice back as an echo. Your words, echoed on another network.

## Use it

The free hosted beta is open at [kotohiko.com](https://kotohiko.com), with a limited number of spots. Sign in with a Bluesky app password, prove your X account with a code in your bio, and your new posts start appearing on Bluesky. When the spots are full, you join a waitlist: forwarding starts when a spot opens, and posts made while you wait are not forwarded. See the [Terms](https://kotohiko.com/terms) and the [Privacy Policy](https://kotohiko.com/privacy) for what it stores.

Prefer to run it yourself? See [Deploy your own](#deploy-your-own).

## Architecture

![Kotohiko architecture: every 15 minutes Cloudflare Cron Triggers start Kotohiko on Cloudflare Workers, which searches users' X posts through SocialData, queues one job per user on Cloudflare Queues, consumes each job to post to Bluesky with that user's app password, and records it in Cloudflare D1, while anyone can sign up and use the dashboard at kotohiko.com, Cloudflare Access protects only /api/* so just the maintainer can open /api/status, and GitHub Actions tests, migrates, and deploys](docs/architecture.svg)

## How it works

- Every 15 minutes, Cloudflare Cron Triggers start Kotohiko on Cloudflare Workers. It searches X through [SocialData](https://socialdata.tools/) for new posts by several users in each search, splitting users into groups so each query stays short, then puts one message per user on Cloudflare Queues. Each message posts that user's new posts to Bluesky with their app password. One Worker can forward for several people.
- It forwards your posts and your replies to yourself (threads). Reposts, quotes, and replies to other people are not forwarded.
- Text, links, images, videos, GIFs, and link cards are carried over. Threads stay threads on Bluesky.
- Videos longer than 3 minutes, or that Bluesky cannot process, are replaced with a link to the post on X.
- Old posts are not forwarded. Forwarding starts from the moment a user becomes active: when they verify their X account, when they leave the waitlist, or when they resume after a pause.
- The forwarded posts are recorded in Cloudflare D1, so each post is forwarded only once.

## Deploy your own

Kotohiko runs on your own Cloudflare account. You never give your X password to anyone.

### What you need

- A [Cloudflare](https://dash.cloudflare.com/sign-up) account. The free plan is enough: Cloudflare Workers, Cloudflare D1, and Cloudflare Queues all have free tiers.
- A [SocialData](https://socialdata.tools/) API key, with credit on the account. With no balance, SocialData rejects every request (HTTP 402).
  SocialData charges $0.0002 per post returned. Kotohiko only asks for new posts, so 10 posts a day cost about $0.06 a month.
- A public X account. SocialData cannot read posts from protected accounts.
- A Bluesky account and an [app password](https://bsky.app/settings/app-passwords) for it.
- Node.js 26 or later.

### Steps

1. Clone the repository and install the dependencies.

   ```sh
   git clone https://github.com/kotohiko-dev/kotohiko.git
   cd kotohiko
   npm install
   ```

2. Sign in to Cloudflare.

   ```sh
   npx cf auth login
   ```

3. Create the D1 database and apply the migrations with the database ID it prints. Then create the Queue.

   ```sh
   npx cf d1 create --name kotohiko
   npx cf d1 migrations apply <DATABASE_ID>
   npx cf queues create --queue-name kotohiko-jobs
   ```

   `npx cf d1 list` shows the database ID again if you need it.

4. Put the Worker's secrets in `.dev.vars`, and your own account details in `user.env`. Git ignores both files.

   ```sh
   touch .dev.vars user.env && chmod 600 .dev.vars user.env
   echo "ENCRYPTION_KEY=$(openssl rand -base64 32)" >> .dev.vars
   echo "SESSION_SECRET=$(openssl rand -base64 32)" >> .dev.vars
   ```

   Open `.dev.vars` in an editor and add your SocialData API key:

   ```sh
   SOCIALDATA_API_KEY=your-socialdata-api-key
   ```

   Open `user.env` and fill in your accounts:

   ```sh
   BSKY_HANDLE=you.bsky.social
   BSKY_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
   X_USERNAME=you
   X_USER_ID=
   ```

   `BSKY_APP_PASSWORD` is the app password, not your main Bluesky password. `X_USERNAME` is without `@`.
   Keep `ENCRYPTION_KEY` safe: if it changes, stored app passwords can no longer be read.

5. Find your numeric X user ID and add it as `X_USER_ID` in `user.env`. Replace `<USERNAME>` with your X username. The command reads the API key from `.dev.vars`, so the key stays out of your shell history.

   ```sh
   env -u SOCIALDATA_API_KEY node --env-file=.dev.vars -e 'fetch(`https://api.socialdata.tools/twitter/user/${process.argv[1]}`, { headers: { Authorization: `Bearer ${process.env.SOCIALDATA_API_KEY}` } }).then((r) => r.json()).then((u) => console.log(u.id_str ?? u))' <USERNAME>
   ```

6. Deploy the Worker with the secrets.

   ```sh
   npm run deploy -- --secrets-file .dev.vars
   ```

   Later deploys keep the secrets, so `npm run deploy` is enough. When you update to a newer version, apply its D1 migrations first with `npx cf d1 migrations apply <DATABASE_ID>`, then run `npm run deploy`. To serve it on your own domain in your Cloudflare account, set `KOTOHIKO_DOMAIN` when you deploy, for example `KOTOHIKO_DOMAIN=example.com npm run deploy`; the `workers.dev` URL is then turned off.

   The "Coming next" form on the home page sends a confirmation email through [Resend](https://resend.com). It stays off unless you set it up: verify a sending domain in Resend, add `RESEND_API_KEY` to `.dev.vars`, and set `KOTOHIKO_NOTIFY_FROM` to an address on that domain when you deploy, for example `KOTOHIKO_NOTIFY_FROM=notify@mail.example.com npm run deploy -- --secrets-file .dev.vars`. Without it, the form answers that it could not send the email.

   To keep bots off that form, create a [Turnstile](https://developers.cloudflare.com/turnstile/) widget for your domain, add its secret key as `TURNSTILE_SECRET` in `.dev.vars`, and set `KOTOHIKO_TURNSTILE_SITE_KEY` to its site key when you deploy. Without it, the form has no bot check.

7. Add yourself as a user. The script checks your Bluesky login, encrypts the app password, and writes the database change to `add-user.json`.

   ```sh
   node --env-file=.dev.vars --env-file=user.env scripts/add-user.ts > add-user.json
   npx cf d1 query <DATABASE_ID> --batch @add-user.json
   rm add-user.json
   ```

   You can also open your Worker's URL (`https://kotohiko.<your-subdomain>.workers.dev`), sign in with Bluesky, and verify your X account there.

That's it. Kotohiko checks X every 15 minutes and forwards the posts you make from now on to Bluesky.

Anyone who can open your Worker's URL can sign up. To keep it to yourself, put the whole Worker behind Cloudflare Access (see [Status page](#status-page)). `BETA_LIMIT` in `cloudflare.config.ts` only caps how many accounts forward at once; it does not decide who can sign up.

To deploy automatically from GitHub Actions, see the Secrets section of [CONTRIBUTING.md](CONTRIBUTING.md).

## Status page

`GET /api/status` returns the number of users by status, the number of forwarded posts, and the latest five.

It is protected by [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Open it in a browser and sign in. Requests that did not pass Access get `401`.
To set it up, open the Worker in the Cloudflare dashboard, go to **Access**, select **Protect this Worker behind Access**, and allow only your own email address:

- Just for you: protect **All traffic**. The sign-in page is then private too.
- Open sign-up (like the hosted beta): protecting the Worker always covers all of it, so instead add a self-hosted Access application (**Zero Trust → Access → Applications**) for the path `/api/*` on each hostname of the Worker. Then remove the Worker-level protection (**Protect this Worker behind Access**), or it keeps covering `/` and visitors still have to sign in before they can reach sign-up.

## Stack

- [Cloudflare Workers](https://developers.cloudflare.com/workers/) with [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/) and [Cloudflare Queues](https://developers.cloudflare.com/queues/)
- [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) for the status page
- TypeScript and [Hono](https://hono.dev/)
- [Vitest](https://vitest.dev/) with the [Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)
- [Biome](https://biomejs.dev/)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

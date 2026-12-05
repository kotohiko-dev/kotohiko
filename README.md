# Kotohiko

A Cloudflare Worker that forwards your own posts on X to Bluesky.

The name comes from Japanese: _koto_ (言) means "words", and _hiko_ (彦) comes from _yamabiko_ (山彦), the spirit of the mountains that sends your voice back as an echo. Your words, echoed on another network.

## Architecture

![Kotohiko architecture: SocialData reads my X posts, Cron Triggers start Kotohiko on Cloudflare every 15 minutes, posts go to Bluesky, forwarded posts are recorded in D1, GitHub Actions deploys with cf, and Cloudflare Access lets only me open /api/status](docs/architecture.svg)

## How it works

- Every 15 minutes, the Worker fetches your recent posts from X through [SocialData](https://socialdata.tools/) and posts the new ones to Bluesky.
- It forwards your posts and your replies to yourself (threads). Reposts, quotes, and replies to other people are not forwarded.
- Text, links, images, videos, GIFs, and link cards are carried over. Threads stay threads on Bluesky.
- Videos longer than 3 minutes, or that Bluesky cannot process, are replaced with a link to the post on X.
- On the first run it does not forward old posts. It starts from your latest post at that time.
- The forwarded posts are recorded in D1, so each post is forwarded only once.

## Deploy your own

Kotohiko runs on your own Cloudflare account. You never give your X password to anyone.

### What you need

- A [Cloudflare](https://dash.cloudflare.com/sign-up) account. The free plan is enough.
- A [SocialData](https://socialdata.tools/) API key. SocialData charges $0.0002 per post returned, with no subscription.
  At the default 15-minute interval, each run reads about 20 posts, so expect about $0.40 a day (about $12 a month).
  To pay less, change `schedule` in `cloudflare.config.ts`, for example to `"0 * * * *"` (hourly).
  Add credit to your SocialData account first. With no balance, SocialData rejects every request (HTTP 402).
- A public X account. SocialData cannot read posts from protected accounts, so forwarding never starts for them.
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

3. Create the D1 database, then apply the migrations with the database ID it prints.

   ```sh
   npx cf d1 create --name kotohiko
   npx cf d1 migrations apply <DATABASE_ID>
   ```

   `npx cf d1 list` shows the ID again if you need it.

4. Put your secrets in `.dev.vars`. Git ignores this file, so it is never committed.

   ```sh
   touch .dev.vars && chmod 600 .dev.vars
   ```

   Open `.dev.vars` in an editor and fill in the values:

   ```sh
   SOCIALDATA_API_KEY=your-socialdata-api-key
   BSKY_HANDLE=you.bsky.social
   BSKY_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
   X_USER_ID=
   ```

   `BSKY_APP_PASSWORD` is the app password, not your main Bluesky password.

5. Find your numeric X user ID and add it as `X_USER_ID` in `.dev.vars`. Replace `<USERNAME>` with your X username (without `@`). The command reads the API key from `.dev.vars`, so the key stays out of your shell history.

   ```sh
   env -u SOCIALDATA_API_KEY node --env-file=.dev.vars -e 'fetch(`https://api.socialdata.tools/twitter/user/${process.argv[1]}`, { headers: { Authorization: `Bearer ${process.env.SOCIALDATA_API_KEY}` } }).then((r) => r.json()).then((u) => console.log(u.id_str ?? u))' <USERNAME>
   ```

6. Deploy the Worker with the secrets.

   ```sh
   npm run deploy -- --secrets-file .dev.vars
   ```

   Later deploys keep the secrets, so `npm run deploy` is enough.

The first run, within 15 minutes, records your latest X post as the starting point. Posts you make after that appear on Bluesky.
If your X account has no posts yet, Kotohiko starts from your first post: that post is not forwarded, and the ones after it are.

To deploy automatically from GitHub Actions, see the Secrets section of [CONTRIBUTING.md](CONTRIBUTING.md).

## Status page

`GET /api/status` returns the last seen X post ID, the number of forwarded posts, and the latest five.

It is protected by [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Open it in a browser and sign in. Requests that did not pass Access get `401`.
To set it up, open the Worker in the Cloudflare dashboard, go to **Access**, select **Protect this Worker behind Access** with **All traffic**, and allow only your own email address.

## Stack

- [Cloudflare Workers](https://developers.cloudflare.com/workers/) with Cron Triggers and [D1](https://developers.cloudflare.com/d1/)
- TypeScript and [Hono](https://hono.dev/)
- [Vitest](https://vitest.dev/) with the [Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)
- [Biome](https://biomejs.dev/)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

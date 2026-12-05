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

4. Deploy the Worker.

   ```sh
   npm run deploy
   ```

5. Set the four secrets. Each command asks for the value.

   ```sh
   npx wrangler secret put X_USER_ID --name kotohiko
   npx wrangler secret put SOCIALDATA_API_KEY --name kotohiko
   npx wrangler secret put BSKY_HANDLE --name kotohiko
   npx wrangler secret put BSKY_APP_PASSWORD --name kotohiko
   ```

   | Secret               | Value                                            |
   | -------------------- | ------------------------------------------------ |
   | `X_USER_ID`          | Your numeric X user ID (see below)               |
   | `SOCIALDATA_API_KEY` | Your SocialData API key                          |
   | `BSKY_HANDLE`        | Your Bluesky handle, e.g. `you.bsky.social`      |
   | `BSKY_APP_PASSWORD`  | The app password, not your main Bluesky password |

   To find your numeric X user ID, replace `<USERNAME>` with your X username (without `@`) and read `id_str` in the response:

   ```sh
   curl -H "Authorization: Bearer <SOCIALDATA_API_KEY>" https://api.socialdata.tools/twitter/user/<USERNAME>
   ```

That's it. Within 15 minutes, the first run records your latest X post as the starting point. Posts you make after that appear on Bluesky.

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

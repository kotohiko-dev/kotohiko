# Contributing

Rules for branches, pull requests, releases, and deployment in this repository.

## Branches

| Branch      | Purpose                                               | Created from | Merges into         |
| ----------- | ----------------------------------------------------- | ------------ | ------------------- |
| `main`      | Production. Every push deploys and creates a release. | —            | —                   |
| `develop`   | Integration branch. Default branch.                   | —            | `main` (release PR) |
| `feature/*` | New features, fixes, and chores.                      | `develop`    | `develop`           |
| `hotfix/*`  | Urgent fixes for production.                          | `main`       | `main`              |

- Do not push directly to `main` or `develop`. Always open a pull request.
- Delete branches after they are merged.

## Pull Requests

- Fill in the PR template.
- Use [Conventional Commits](https://www.conventionalcommits.org/) prefixes in commit messages and PR titles (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `ci:`).
- `main` and `develop` are protected by a ruleset: a pull request, one approval from a code owner (see `.github/CODEOWNERS`), resolved review threads, and a passing **CI** check (`check-and-test`) are required.
  Force pushes and branch deletion are blocked. Organization owners and repository admins can bypass the approval only when merging a pull request.

## Releases

A release is a pull request from `develop` into `main`.

1. Open a PR from `develop` into `main`. Title it `release: <short summary>`.
2. Add a label to choose the version bump. Without a label, the patch version goes up.

   | Label           | Example             |
   | --------------- | ------------------- |
   | (none)          | `v0.1.0` → `v0.1.1` |
   | `release:minor` | `v0.1.0` → `v0.2.0` |
   | `release:major` | `v0.1.0` → `v1.0.0` |

3. Wait for CI to pass, then merge.
4. After the merge, two workflows run on `main`:
   - **Deploy** deploys the Worker to Cloudflare Workers.
   - **Release** creates the `vX.Y.Z` tag and a GitHub Release with generated release notes.

## Hotfixes

1. Create `hotfix/<name>` from `main`.
2. Open a PR into `main`, wait for CI, and merge. This deploys and creates a patch release.
3. Open a PR from `main` into `develop` so `develop` gets the fix too.

## Manual Deploy

Run the **Deploy** workflow from the GitHub Actions tab ("Run workflow").
It always deploys `main`.

## Database

The Worker stores users (with their last seen X post ID) and forwarded posts in the D1 database `kotohiko` (binding `DB`). The `state` table is only read once, by `scripts/add-user.ts`, when moving from the single-user version.

- Schema changes go in `migrations/` as new numbered SQL files.
- The Deploy workflow applies them to the production database with `cf d1 migrations apply` before deploying.
  Unlike Wrangler, `cf d1 migrations apply` targets the remote database unless you pass `--local`.
- Tests apply the migrations to a local database automatically.

## Development

| Command                   | What it does                                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`             | Runs the Worker locally with `cf dev`.                                                                                                                                                                              |
| `npm run check`           | Type-checks with `tsc`, lints and checks formatting with Biome, fails if code or config has comments (`scripts/check-comments.ts`), and fails if the project uses Wrangler instead of `cf` (`scripts/check-cf.ts`). |
| `npm test`                | Runs the tests with Vitest inside the Workers runtime.                                                                                                                                                              |
| `npx biome check --write` | Fixes formatting and safe lint issues.                                                                                                                                                                              |

The Worker is configured in `cloudflare.config.ts` and managed with the [`cf` CLI](https://developers.cloudflare.com/cf/).
`npm run types` writes the Worker types to `.cloudflare/types/`, which is not committed. `npm run check` regenerates them.

## Secrets

GitHub Actions secrets:

| Secret                  | Used by |
| ----------------------- | ------- |
| `CLOUDFLARE_API_TOKEN`  | Deploy  |
| `CLOUDFLARE_ACCOUNT_ID` | Deploy  |

`CLOUDFLARE_API_TOKEN` needs the "Edit Cloudflare Workers" template permissions plus **D1: Edit** (for `cf d1 migrations apply`).

GitHub Actions variables:

| Variable                      | Used by | Value                                                                                                                                                                                            |
| ----------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `D1_DATABASE_ID`              | Deploy  | The ID of the D1 database `kotohiko` (`cf d1 list`)                                                                                                                                              |
| `KOTOHIKO_DOMAIN`             | Deploy  | Optional. A custom domain in your Cloudflare account to attach the Worker to, such as `kotohiko.com`                                                                                             |
| `KOTOHIKO_REPORT_TO`          | Deploy  | Optional. An Email Routing destination address that gets a daily usage report at 12:00 UTC, sent from `report@` your `KOTOHIKO_DOMAIN`. Needs `KOTOHIKO_DOMAIN` and Email Routing on that domain |
| `KOTOHIKO_NOTIFY_FROM`        | Deploy  | Optional. The address that sends the confirmation email for the "Coming next" form, such as `notify@mail.kotohiko.com`. Its domain must be verified in Resend. Needs the `RESEND_API_KEY` secret |
| `KOTOHIKO_TURNSTILE_SITE_KEY` | Deploy  | Optional. The site key of a Turnstile widget for your domain. Turns on the bot check on the "Coming next" form. Needs the `TURNSTILE_SECRET` secret                                              |

Secrets the Worker reads at runtime are not in GitHub. Upload them with `npm run deploy -- --secrets-file .dev.vars`, or set one with `npx wrangler secret put <NAME> --name kotohiko`.

| Secret               | Value                                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `SOCIALDATA_API_KEY` | Your [SocialData](https://socialdata.tools/) API key                                                           |
| `ENCRYPTION_KEY`     | A random 32-byte key in base64 (`openssl rand -base64 32`). Encrypts users' app passwords.                     |
| `SESSION_SECRET`     | A random value (`openssl rand -base64 32`). Signs the sign-in cookie and derives X verification codes.         |
| `RESEND_API_KEY`     | Optional. A [Resend](https://resend.com/) API key with sending access to the domain of `KOTOHIKO_NOTIFY_FROM`. |
| `TURNSTILE_SECRET`   | Optional. The secret key of the Turnstile widget whose site key is `KOTOHIKO_TURNSTILE_SITE_KEY`.              |

Users and their Bluesky app passwords are stored in D1 (`users`), not in secrets.
Changing `ENCRYPTION_KEY` makes every stored app password unreadable. Changing `SESSION_SECRET` signs everyone out and changes pending X verification codes.

`BETA_LIMIT` in `cloudflare.config.ts` is the number of users who can be active or paused at once. Others join a waitlist and are promoted at the start of each cron run.

The Worker also needs the Queue `kotohiko-jobs` (binding `QUEUE`). Create it once with `npx cf queues create --queue-name kotohiko-jobs`.

List each new one here when you add it.

## Moving production from the single-user version

The single-user version read `X_USER_ID`, `BSKY_HANDLE`, and `BSKY_APP_PASSWORD` from secrets. The multi-user version reads users from D1. Do this once, in order:

1. Create the Queue: `npx cf queues create --queue-name kotohiko-jobs`.
2. Put `ENCRYPTION_KEY` and `SESSION_SECRET` (each `openssl rand -base64 32`) and `SOCIALDATA_API_KEY` in `.dev.vars`, and set both new secrets on the Worker: `npx wrangler secret put ENCRYPTION_KEY --name kotohiko` and `npx wrangler secret put SESSION_SECRET --name kotohiko`.
3. Before releasing, set the repository variable `KOTOHIKO_DOMAIN` to `kotohiko.com`. The release attaches the Worker to that domain. The Worker's Access application (**Protect this Worker behind Access**, only you) already covers every hostname of the Worker, including custom domains, so sign-up and `/api/status` stay private there too. Until step 7, shared `kotohiko.com` links show no preview card, because crawlers get the Access challenge instead of `/` and `/og.jpg`. This is expected: opening `/` to crawlers would also open sign-up.
4. Release. The Deploy workflow applies `0003_users.sql` and deploys. Until step 5, no one is forwarded, and nothing is lost.
5. Add yourself as in the README's "Add yourself as a user" step. Because the old `state.last_id` exists, you start from it, so posts made since the release are forwarded too. Existing `posts` are assigned to you, so replies to them stay threaded.
6. Check `/api/status`: `users` shows `{ "active": 1 }`.
7. To open sign-up, protect only `/api/*`. Worker-level Access always covers the whole Worker, so replace it with self-hosted Access applications on the paths `kotohiko.com/api/*` and `kotohiko.<your-subdomain>.workers.dev/api/*`, with the same policy. Delete the Worker-level application, then check both hostnames again: `/` opens without signing in, and `/api/status` asks you to sign in and then returns the status JSON. If `/api/status` returns `401` after you sign in, the path of that hostname's application is wrong.
8. Remove the old secrets: `npx wrangler secret delete X_USER_ID --name kotohiko` (and `BSKY_HANDLE`, `BSKY_APP_PASSWORD`).

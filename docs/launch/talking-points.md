# Talking points for the launch comments

Product Hunt and Hacker News both ask makers to write their own comments, without an LLM. This file is not a draft. It lists the points to cover and the facts behind them, so the maker can write the comments and replies in their own words.

## What to cover

### Product Hunt: maker's first comment

The top launches in December 2026 used about 190 to 260 words, in this order:

1. A greeting and who you are (your name, maker of Kotohiko)
2. Why you made it, as a short personal story
3. How it works, in 3 to 5 bullets
4. What it stores, and that it is free and open source
5. One specific question to readers, about the product

### Show HN: title and first comment

- Title format: `Show HN: Kotohiko – <lowercase description>`, under 80 characters, with an en dash. "Open source" in the title did not help in the top 30.
- Link the GitHub repository, because the hosted version needs a sign-in. Mention the hosted beta in the comment.
- The well-received first comments used about 150 words, in this order: why you made it, the stack and architecture, honest limits, and a specific question.
- Use a personal username, not the product name. Do not ask anyone to upvote or comment.

## Why it exists

From the maintainer's own blog post of December 5, 2026, the day the first version went live: [I Built Kotohiko, a Tool That Forwards My X Posts to Bluesky](https://itsuking-blog.itsuking.workers.dev/en/blog/qk6r5lqvq/) (English; [Japanese](https://itsuking-blog.itsuking.workers.dev/blog/qk6r5lqvq/)). It is a good link for the backstory in both comments.

- The maintainer posts on X and wanted the same posts on Bluesky without doing it twice, and to run the cross-posting themselves.
- Hosted cross-posting tools were a poor fit: the one they looked at, OpenPost, starts at $29 a month for its cloud version, and they read that its X sign-in does not work with X apps created from December 1, 2026. Check both claims before repeating them, or leave the competitor unnamed.
- Posting to X from outside is hard, so the design flips it: keep posting on X as usual, and only read from X.
- Polling with Cron Triggers was chosen over SocialData's push monitoring, because push needs a public endpoint and a running monitor.
- The first version forwarded only text and links for one account. Threads, images, link cards, and the status page came after, and then the multi-user hosted beta.
- Other networks (Instagram, TikTok, Discord) were on the list from the start; see issue #30.

## Facts

Check these against the code before you quote them.

| Topic             | Fact                                                                                                                                                                                         | Where                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Interval          | Checks for new posts every 15 minutes                                                                                                                                                        | `cloudflare.config.ts` (cron `*/15 * * * *`)            |
| Reading X         | SocialData's search API. Users are grouped into one query, `(from:a since_id:…) OR (from:b since_id:…)`, split when the query gets too long                                                  | `src/socialdata.ts`, `src/poll.ts`                      |
| Cost              | SocialData charges $0.0002 per post returned; 10 posts a day is about $0.06 a month                                                                                                          | README                                                  |
| Delivery          | One Cloudflare Queues message per user, so each user gets their own subrequest budget                                                                                                        | `src/poll.ts`, `src/index.ts`                           |
| What carries over | Text, links, threads (replies to yourself), images, videos, GIFs, and a link card for the first link when there is no media                                                                  | README                                                  |
| What does not     | Reposts, quotes, replies to others, posts from before you became active                                                                                                                      | README                                                  |
| Videos            | Over 3 minutes, or not processable by Bluesky, become a link to the post on X                                                                                                                | `src/video.ts` (`MAX_DURATION_MS = 180_000`)            |
| Failures          | A post that fails to be created on Bluesky 3 times in a row is skipped. Failures before that, such as signing in with a revoked app password, do not count, so the post is retried every run | `src/forward.ts` (`MAX_ATTEMPTS`)                       |
| Duplicates        | Each forwarded post ID is recorded in D1 and checked before posting. The record is written after the Bluesky post, so if that write fails, a later run can post it again                     | `src/forward.ts`                                        |
| Bluesky sign-in   | App password, checked with `createSession`, stored with AES-GCM (random 12-byte IV, key in a Worker secret)                                                                                  | `src/crypto.ts`, `src/account.ts`                       |
| X ownership       | A code derived with HMAC from the account ID, placed in the X bio, checked once                                                                                                              | `src/account.ts`                                        |
| Session           | One signed, HttpOnly cookie, 30 days                                                                                                                                                         | `src/web.ts`                                            |
| Beta              | 30 spots, counting active and paused accounts; the rest wait, and waiting accounts move up in sign-up order (account ID) when a spot opens                                                   | `cloudflare.config.ts` (`BETA_LIMIT`), `src/account.ts` |
| Stack             | TypeScript, Hono (server-rendered HTML), Cloudflare Workers, D1, Queues, Access; Vitest and Biome                                                                                            | README                                                  |
| Size              | About 2,600 lines of TypeScript in `src`, 82 tests                                                                                                                                           | `wc -l`, `npm test`                                     |
| License           | MIT; self-hostable on the Cloudflare free plan                                                                                                                                               | `LICENSE`, README                                       |

## Questions to expect

The answers below are facts to draw on, not text to paste.

**Is reading X this way allowed?**
Kotohiko does not use the X API or scrape X itself. It reads public posts through SocialData, a third-party API. If SocialData stops working, forwarding stops until it is replaced. Protected accounts are not supported. Do not make legal claims; say what it does.

**Why not the official X API?**
The maintainer's answer: running it personally, cost came first, and SocialData costs far less than the X API for this. Facts: SocialData charges per post returned, so a small beta costs cents a month.

**Why an app password and not Bluesky OAuth?**
App passwords are simple and can be revoked in Bluesky at any time, which stops Kotohiko from signing in to Bluesky with it. Your Kotohiko dashboard session is separate. The maintainer's answer: OAuth is very welcome and planned, tracked in issue #39, and contributors who want to help, or become maintainers, are very welcome. AT Protocol OAuth needs DPoP, a confidential client, and token refresh, and has no official Workers example yet.

**Can you, the operator, read my app password?**
Be honest: the Worker decrypts it to post, so whoever controls the Worker's secrets could. It is encrypted at rest and never logged. Deleting the account removes it at once, but Cloudflare's database backups can hold it for up to 30 days. Self-hosting removes the need to trust the operator.

**What do you store?**
Bluesky DID and handle, the encrypted app password, X user ID and username, forwarded post IDs and Bluesky URIs, the status, and the last checked post ID. Post text and media are not kept; they wait in the queue for minutes, at most 4 days. Request logs with IP addresses are kept by Cloudflare for up to 7 days. See `/privacy`.

**How is it different from other cross-posting tools?**
You keep posting natively on X; there is no separate app to post from. Threads and media come along. It is open source and you can run your own copy. Check any competitor's features before naming them.

**Why 15 minutes, not real time?**
Polling keeps costs low (one grouped search per run) and needs no webhooks. Faster polling would cost more SocialData credits.

**Bluesky to X, or other networks?**
Only X to Bluesky today. Other directions and networks are tracked as an idea in issue #30.

**What happens when the beta is full, and will it cost money later?**
The waitlist moves up automatically. The maintainer's answer on pricing: not decided yet. Kotohiko was built to be cheaper than existing hosted tools, so it stays free for a good while, and if it ever charges, it will cost far less than those tools.

**Was it built with AI?**
Yes, with AI coding tools; answer plainly. The maintainer's position: using AI is fine when the maker can (1) deliver what users need, (2) run, maintain, and recover the system when it breaks, and (3) explain why each choice was made ("the AI said so" is not a reason). Point to evidence rather than arguing about AI itself:

- What users need: verified against the real service, such as the same post on X and Bluesky one minute apart
- Running it: 82 tests, CI, CodeQL, and the production runbook in `CONTRIBUTING.md`; incidents such as a SocialData outage are handled by retrying on the next run. Each run reads at most five search pages for a group of users, so a long outage with a large backlog can skip the oldest posts
- Choices: the blog post and the facts above explain SocialData, polling, app passwords, and Cloudflare

Reference: MonotaRO Tech Blog, December 8, 2026, on what taking responsibility for AI output means in practice (in Japanese).

## Before you post

- [x] Decide the answers on the X API and future pricing
- [x] Decide the answers on OAuth plans and how it was built
- [ ] Check that the beta has free spots on the day
- [ ] Write both comments yourself

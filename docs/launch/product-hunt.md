# Product Hunt launch kit

Launch: Saturday, December 12, 2026, 00:01 PT (17:01 JST). Tracked in #38.

## Listing

| Field            | Value                                    |
| ---------------- | ---------------------------------------- |
| Name             | Kotohiko                                 |
| Tagline (60 max) | Post on X, and it's on Bluesky too       |
| Website          | https://kotohiko.com                     |
| Source           | https://github.com/kotohiko-dev/kotohiko |
| Pricing          | Free                                     |
| Topics (3 max)   | Social Media, Twitter, Open Source       |
| Thumbnail        | `docs/brand/mark-240.png` (240×240)      |

Other taglines, if the first one is taken or feels off:

- Forward your X posts to Bluesky automatically
- Your X posts, echoed on Bluesky. Free and open source

### Description

Keep it under 260 characters; the limit on the form is 260 or 500 depending on the source.

> Kotohiko forwards your new X posts to Bluesky within 15 minutes, with threads, images, videos, GIFs, and link cards. Sign in with a Bluesky app password and prove your X account with a code in your bio. Free beta. Open source and self-hostable on Cloudflare.

## Gallery

2540×1520 PNGs (1270×760 at 2x). The first image is the one shown in the feed.

| File            | Shows                                                                     |
| --------------- | ------------------------------------------------------------------------- |
| `gallery-1.png` | The headline, and the same real post on X and on Bluesky one minute apart |
| `gallery-2.png` | The three setup steps, next to the Connect your X account screen          |
| `gallery-3.png` | The dashboard with forwarding on                                          |
| `gallery-4.png` | What is forwarded and what is not                                         |
| `gallery-5.png` | Open source, with the architecture diagram                                |

Screens 2 and 3 are rendered from the real pages with example data (`@you`, `@you.bsky.social`). The post in screen 1 is the maintainer's own post, the same one used on the landing page.

## Maker's first comment

> Hi Product Hunt! I'm the maker of Kotohiko.
>
> Kotohiko copies your new posts on X to Bluesky, so you can stay on both without posting twice. The name is Japanese: _koto_ means "words", and _hiko_ comes from _yamabiko_, the mountain spirit that sends your voice back as an echo.
>
> How it works:
> 1. Sign in with a Bluesky app password, never your main password.
> 2. Prove your X account by putting a short code in your bio.
> 3. Post on X as usual. Every 15 minutes, Kotohiko forwards new posts, with threads, images, videos, GIFs, and link cards.
>
> What it stores: your Bluesky handle and an encrypted app password, your X username, and the IDs of forwarded posts so nothing is posted twice. It never keeps your post text or media. You can pause or delete your account at any time.
>
> This is a free beta with a limited number of spots. When it is full, you join a waitlist and forwarding starts when a spot opens.
>
> It's open source under the MIT license, and runs on Cloudflare Workers, D1, and Queues. If you'd rather run it yourself, the README shows how to deploy your own copy.
>
> I'd love to hear what you'd want next. Feedback and issues are welcome on GitHub.

## On the day

- [ ] Check `BETA_LIMIT` (30) against the active users and the waitlist
- [ ] Watch the first cron runs and `/api/status`
- [ ] Reply to comments

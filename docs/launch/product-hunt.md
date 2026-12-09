# Product Hunt launch kit

Launch: Saturday, December 12, 2026, 00:01 PT (17:01 JST). Tracked in #38.

## Listing

| Field            | Value                                                       |
| ---------------- | ----------------------------------------------------------- |
| Name             | Kotohiko                                                    |
| Tagline (60 max) | Forward your X posts to Bluesky, threads and media included |
| Website          | https://kotohiko.com                                        |
| Source           | https://github.com/kotohiko-dev/kotohiko                    |
| Pricing          | Free                                                        |
| Topics (3 max)   | Social Media, Twitter, Open Source                          |
| Thumbnail        | `docs/brand/mark-240.png` (240×240)                         |

Other taglines, if the first one is taken or feels off:

- Post on X once, and it shows up on Bluesky too
- Post on X, and it's on Bluesky too
- Your X posts, echoed on Bluesky. Free and open source

### Description

> Post once, be on both networks. Kotohiko checks X every 15 minutes and copies your new posts to Bluesky, so your Bluesky followers see your posts without you lifting a finger. Threads stay threads, and images, GIFs, link cards, and videos up to 3 minutes come along; longer videos become a link to X. Setup is one sign-in and a code in your X bio, with no X password. Your app password is stored encrypted, and your posts only pass through on the way, never stored. Free beta. Open source (MIT).

If the form limits the description to 260 characters, use this one instead:

> Kotohiko checks X every 15 minutes and forwards your new posts to Bluesky, with threads, images, videos, GIFs, and link cards. Set up with a Bluesky app password and a code in your X bio. Free beta. Open source and self-hostable on Cloudflare.

## Gallery

2540×1520 PNGs (1270×760 at 2x). The first image is the one shown in the feed.

| File            | Shows                                                                     |
| --------------- | ------------------------------------------------------------------------- |
| `gallery-1.png` | The headline, and the same real post on X and on Bluesky one minute apart |
| `gallery-2.png` | The three setup steps, next to the Connect your X account screen          |
| `gallery-3.png` | The dashboard with forwarding on                                          |
| `gallery-4.png` | What is forwarded and what is not                                         |
| `gallery-5.png` | Privacy: what is stored, and what is never kept or asked for              |
| `gallery-6.png` | The free beta's limited spots, with the waitlist screen                   |
| `gallery-7.png` | Open source, with the architecture diagram                                |

Screens 2, 3, and 6 are rendered from the real pages with example data (`@you`, `@you.bsky.social`). The post in screen 1 is the maintainer's own post, the same one used on the landing page.

## Maker's first comment

Product Hunt does not allow comments written by an LLM, so the maker writes this one in their own words. Points to cover:

- Why you made it, in your own words
- How it works: an app password, a code in your X bio, then post as usual
- What it stores and what it never keeps (post text and media)
- The free beta has limited spots, with a waitlist
- Open source (MIT), and you can run your own copy on Cloudflare
- One question that invites feedback

## On the day

- [ ] Check `BETA_LIMIT` (30) against the active users and the waitlist
- [ ] Watch the first cron runs and `/api/status`
- [ ] Reply to comments

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People around the world who post on X and also want to be present on Bluesky, without posting twice. They sign up once on the hosted beta and then forget about it. The interface is in English.

A second, smaller audience is developers who self-host Kotohiko on their own Cloudflare account from the open-source repository.

## Product Purpose

Kotohiko forwards a person's own X posts to their Bluesky account automatically. Success means a user signs up in a few minutes, and from then on, every new post they make on X appears on Bluesky after the next check (every 15 minutes), in the same shape, with no further effort.

## Positioning

Direction: Kotohiko is growing into an open-source alternative to Openpost-style cross-posting tools. Today it forwards X to Bluesky; later it should detect posts on one network and publish them to others (for example Instagram to TikTok). Only X to Bluesky exists now; do not claim other networks until they ship.

- Open source (MIT), and it can be self-hosted on Cloudflare Workers.
- Posts arrive in the same shape: threads stay threads, and images, videos, GIFs, and link cards are carried over.
- Free and hands-off: the hosted beta is free, and after one sign-up nothing more is needed.

## Operating Context

- Sign-in uses a Bluesky handle and an app password, created in Bluesky's settings. Kotohiko never asks for the X password.
- The X account is proven by placing a one-time code in the X bio. The account must be public.
- Forwarding runs every 15 minutes. Old posts are not forwarded; forwarding starts from the moment the user is activated or resumes.
- Users can pause, resume, sign out, and delete their account, which also deletes the stored app password and forwarding history.

## Capabilities and Constraints

- Forwards the user's own posts and their replies to themselves (threads). Reposts, quotes, and replies to other people are not forwarded.
- Videos longer than 3 minutes, or that Bluesky cannot process, become a link to the X post.
- Free beta with a limited number of spots (`BETA_LIMIT`, 30 by default); when full, new users join a waitlist and are promoted automatically.
- App passwords are stored encrypted (AES-GCM) and can be revoked in Bluesky at any time.
- Server-rendered pages on Cloudflare Workers with Hono. Pages must be self-contained: no external fonts, CDNs, or remote images.
- Repository rule: no comments in TypeScript source files.

## Brand Commitments

- Name: Kotohiko. From Japanese _koto_ (言, "words") and _hiko_ from _yamabiko_ (山彦), the mountain spirit that echoes your voice back. "Your words, echoed on another network." Not binding as a visual theme.
- Repository: https://github.com/kotohiko-dev/kotohiko
- Visual direction (chosen 2026-12-06): the category standard, executed to the craft level of Linear: dark ground, hairline borders, precise spacing and type, one restrained accent. No look tied to a single network's colours, because more networks are planned.

## Evidence on Hand

- No logo, screenshots, testimonials, user counts, or press yet. Do not invent any.
- Architecture diagram: `docs/architecture.svg`.

## Product Principles

1. Set it and forget it: the user's job is done after sign-up; every screen after that is about reassurance and control.
2. Honest about trust: say plainly what is stored, how to revoke it, and what is not forwarded.
3. Faithful forwarding: the promise is that a post on Bluesky looks like the post on X.
4. Open by default: the code is public, and self-hosting is a first-class path.

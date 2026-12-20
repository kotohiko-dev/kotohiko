import { REPO } from "./layout.ts";
import { PRIVACY_UPDATED, UPDATED } from "./legal.ts";

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

export function proseMarkdown(page: string): string {
  return page
    .replace(/\s+/g, " ")
    .replace(/<\/?article[^>]*>/g, "")
    .replace(/<a href="([^"]*)">\s*(.*?)\s*<\/a>/g, "[$2]($1)")
    .replace(/<\/?b>/g, "**")
    .replace(/<h1>\s*(.*?)\s*<\/h1>/g, "\n\n# $1\n\n")
    .replace(/<h2>\s*(.*?)\s*<\/h2>/g, "\n\n## $1\n\n")
    .replace(/<li>\s*(.*?)\s*<\/li>/g, "- $1\n")
    .replace(/<\/?(p|ul)[^>]*>/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
    .concat("\n");
}

export const landingMarkdown = (origin: string) => `# Kotohiko

Post on X. It's on Bluesky too.

Kotohiko checks X every 15 minutes and forwards your new posts to Bluesky, with threads, images, videos, and link cards. It is a free beta with a limited number of spots; when it is full, you join a waitlist.

## What carries over

Forwarded as they are:

- Text and links
- Threads, kept as threads
- Images, videos, and GIFs
- A link card for the first link, when there is no media

Not forwarded:

- Reposts and quotes
- Replies to other people
- Posts from before you signed up
- Videos over 3 minutes, or that Bluesky cannot process, become a link to the post on X

## How it works

1. Sign in with a Bluesky app password at ${origin}/signin.
2. Prove your X account with a code in your bio.
3. Post on X as usual. Kotohiko checks every 15 minutes and forwards new public posts to Bluesky.

## Coming next

Kotohiko is adding Instagram Reels to TikTok, X to Threads, and X to Mastodon. They will be open source too, so you can run your own copy. Vote for the one you want first at ${origin}/notify, and leave your email if you want to hear once when it opens. Want another pair of networks? Tell us at ${REPO}/issues/30.

## Your accounts stay yours

Kotohiko never asks for your X password or your main Bluesky password. It stores your Bluesky app password encrypted, and you can revoke it in Bluesky at any time. Pause or delete your account on your dashboard whenever you like.

Kotohiko is open source under the MIT license. Read the code, or run your own copy on Cloudflare.

- [Source on GitHub](${REPO})
- [Deploy your own](${REPO}#deploy-your-own)
- [Terms of Service](${origin}/terms)
- [Privacy Policy](${origin}/privacy)
`;

export const notFoundMarkdown = (origin: string) => `# Not found

There is no page at this address.

- [Kotohiko](${origin}/)
- [Sitemap](${origin}/sitemap.xml)
`;

export const robots = (origin: string) => `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /dashboard
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;

export const PUBLIC_PATHS = ["/", "/terms", "/privacy"];

const isoDate = (date: string) =>
  new Date(`${date} UTC`).toISOString().slice(0, 10);

const LASTMOD: Record<string, string> = {
  "/terms": isoDate(UPDATED),
  "/privacy": isoDate(PRIVACY_UPDATED),
};

export const sitemap = (
  origin: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PUBLIC_PATHS.map(
  (path) =>
    `  <url><loc>${origin}${path}</loc>${LASTMOD[path] ? `<lastmod>${LASTMOD[path]}</lastmod>` : ""}</url>`,
).join("\n")}
</urlset>
`;

import type { Tweet } from "./text.ts";

const MAX_PAGES = 5;

type Page = { next_cursor?: string | null; tweets: Tweet[] };

async function fetchPage(
  env: Env,
  query: string,
  cursor: string | undefined,
): Promise<Page> {
  const url = new URL("https://api.socialdata.tools/twitter/search");
  url.searchParams.set("query", query);
  url.searchParams.set("type", "Latest");
  if (cursor) url.searchParams.set("cursor", cursor);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${env.SOCIALDATA_API_KEY}` },
  });
  if (!res.ok) throw new Error(`SocialData ${res.status}: ${await res.text()}`);
  return res.json();
}

export type Cursor = { username: string; afterId: string };

export function searchQuery(cursors: Cursor[]): string {
  return cursors
    .map(({ username, afterId }) => `(from:${username} since_id:${afterId})`)
    .join(" OR ");
}

export async function searchTweetsAfter(
  env: Env,
  cursors: Cursor[],
): Promise<Tweet[]> {
  const [after] = cursors
    .map(({ afterId }) => BigInt(afterId))
    .sort((a, b) => (a < b ? -1 : 1));
  const query = searchQuery(cursors);
  const found = new Map<string, Tweet>();
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const { tweets, next_cursor } = await fetchPage(env, query, cursor);
    for (const tweet of tweets) {
      if (BigInt(tweet.id_str) > after) found.set(tweet.id_str, tweet);
    }
    const reachedOld = tweets.some((t) => BigInt(t.id_str) <= after);
    if (reachedOld || !next_cursor || tweets.length === 0) break;
    cursor = next_cursor;
  }
  return [...found.values()].sort((a, b) =>
    BigInt(a.id_str) < BigInt(b.id_str) ? -1 : 1,
  );
}

export type Profile = {
  id_str: string;
  screen_name: string;
  description: string | null;
  protected: boolean | null;
};

export async function fetchProfile(
  env: Env,
  username: string,
): Promise<Profile | null> {
  const res = await fetch(
    `https://api.socialdata.tools/twitter/user/${encodeURIComponent(username)}`,
    { headers: { Authorization: `Bearer ${env.SOCIALDATA_API_KEY}` } },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`SocialData ${res.status}: ${await res.text()}`);
  return res.json();
}

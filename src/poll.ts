import { promoteWaitlist } from "./account.ts";
import { type Cursor, searchQuery, searchTweetsAfter } from "./socialdata.ts";
import type { Tweet } from "./text.ts";

const MAX_QUERY_LENGTH = 500;
const MAX_MESSAGE_BYTES = 120_000;
const encoder = new TextEncoder();

export type Job = { userId: number; tweets: Tweet[] };

type Active = {
  id: number;
  x_user_id: string;
  x_username: string;
  last_id: string;
};

function trimToMessageSize(tweets: Tweet[]): Tweet[] {
  let fitted = tweets;
  while (
    fitted.length > 1 &&
    encoder.encode(JSON.stringify(fitted)).length > MAX_MESSAGE_BYTES
  ) {
    fitted = fitted.slice(0, -1);
  }
  return fitted;
}

const cursorOf = (user: Active): Cursor => ({
  username: user.x_username,
  afterId: user.last_id,
});

function groupByQueryLength(users: Active[]): Active[][] {
  const groups: Active[][] = [];
  let group: Active[] = [];
  for (const user of users) {
    const next = [...group, user];
    if (
      group.length > 0 &&
      searchQuery(next.map(cursorOf)).length > MAX_QUERY_LENGTH
    ) {
      groups.push(group);
      group = [user];
    } else {
      group = next;
    }
  }
  if (group.length > 0) groups.push(group);
  return groups;
}

export async function poll(env: Env, now = Date.now()): Promise<void> {
  await promoteWaitlist(env, now);
  const { results: users } = await env.DB.prepare(
    "SELECT id, x_user_id, x_username, last_id FROM users WHERE status = 'active' AND x_user_id IS NOT NULL AND x_username IS NOT NULL AND last_id IS NOT NULL ORDER BY id",
  ).all<Active>();
  for (const group of groupByQueryLength(users)) {
    const tweets = await searchTweetsAfter(env, group.map(cursorOf));
    for (const user of group) {
      const after = BigInt(user.last_id);
      const own = tweets.filter(
        (tweet) =>
          tweet.user.id_str === user.x_user_id && BigInt(tweet.id_str) > after,
      );
      if (own.length > 0) {
        await env.QUEUE.send({
          userId: user.id,
          tweets: trimToMessageSize(own),
        });
      }
    }
  }
}

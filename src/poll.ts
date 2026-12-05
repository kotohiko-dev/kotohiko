import { searchTweetsAfter } from "./socialdata.ts";
import type { Tweet } from "./text.ts";

const GROUP_SIZE = 15;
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

export async function poll(env: Env): Promise<void> {
  const { results: users } = await env.DB.prepare(
    "SELECT id, x_user_id, x_username, last_id FROM users WHERE status = 'active' AND x_user_id IS NOT NULL AND last_id IS NOT NULL ORDER BY id",
  ).all<Active>();
  for (let i = 0; i < users.length; i += GROUP_SIZE) {
    const group = users.slice(i, i + GROUP_SIZE);
    const [oldest] = group
      .map((user) => BigInt(user.last_id))
      .sort((a, b) => (a < b ? -1 : 1));
    const tweets = await searchTweetsAfter(
      env,
      group.map((user) => user.x_username),
      String(oldest),
    );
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

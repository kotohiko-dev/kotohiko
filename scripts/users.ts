export type NewUser = {
  did: string;
  handle: string;
  appPasswordEnc: string;
  xUserId: string;
  xUsername: string;
};

export type Statement = { sql: string; params: string[] };

export function xIdAt(ms: number): string {
  return String((BigInt(ms) - 1288834974657n) << 22n);
}

export function addUserBatch(user: NewUser, now: number): Statement[] {
  if (!/^\d+$/.test(user.xUserId)) throw new Error("X_USER_ID must be numeric");
  if (!/^\w{1,15}$/.test(user.xUsername)) {
    throw new Error("X_USERNAME must be an X username without @");
  }
  return [
    {
      sql: "INSERT INTO users (bsky_did, bsky_handle, app_password_enc, x_user_id, x_username, status, last_id) VALUES (?1, ?2, ?3, ?4, ?5, 'active', COALESCE((SELECT value FROM state WHERE key = 'last_id'), ?6))",
      params: [
        user.did,
        user.handle,
        user.appPasswordEnc,
        user.xUserId,
        user.xUsername,
        xIdAt(now),
      ],
    },
    {
      sql: "UPDATE posts SET user_id = (SELECT id FROM users WHERE bsky_did = ?1) WHERE user_id IS NULL",
      params: [user.did],
    },
    { sql: "DELETE FROM state", params: [] },
  ];
}

import { createSession } from "../src/bluesky.ts";
import { encrypt } from "../src/crypto.ts";
import { addUserBatch } from "./users.ts";

const env = process.env;
const missing = [
  "ENCRYPTION_KEY",
  "BSKY_HANDLE",
  "BSKY_APP_PASSWORD",
  "X_USER_ID",
  "X_USERNAME",
].filter((name) => !env[name]);
if (missing.length > 0) {
  console.error(`Missing in the environment: ${missing.join(", ")}`);
  process.exit(1);
}

const handle = env.BSKY_HANDLE as string;
const password = env.BSKY_APP_PASSWORD as string;
const session = await createSession(handle, password);
const batch = addUserBatch(
  {
    did: session.did,
    handle,
    appPasswordEnc: await encrypt(env.ENCRYPTION_KEY as string, password),
    xUserId: env.X_USER_ID as string,
    xUsername: env.X_USERNAME as string,
  },
  Date.now(),
);
console.log(JSON.stringify(batch));

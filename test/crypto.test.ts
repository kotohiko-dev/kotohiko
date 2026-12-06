import { env } from "cloudflare:workers";
import { expect, test } from "vitest";
import { decrypt, encrypt } from "../src/crypto.ts";

test("decrypts what it encrypted", async () => {
  const sealed = await encrypt(env.ENCRYPTION_KEY, "app-password");
  expect(sealed).not.toContain("app-password");
  expect(await decrypt(env.ENCRYPTION_KEY, sealed)).toBe("app-password");
});

test("uses a fresh IV each time", async () => {
  const a = await encrypt(env.ENCRYPTION_KEY, "same");
  const b = await encrypt(env.ENCRYPTION_KEY, "same");
  expect(a).not.toBe(b);
});

test("rejects a tampered value", async () => {
  const sealed = await encrypt(env.ENCRYPTION_KEY, "app-password");
  const bytes = Uint8Array.from(atob(sealed), (c) => c.charCodeAt(0));
  bytes[bytes.length - 1] ^= 1;
  await expect(
    decrypt(env.ENCRYPTION_KEY, btoa(String.fromCharCode(...bytes))),
  ).rejects.toThrow();
});

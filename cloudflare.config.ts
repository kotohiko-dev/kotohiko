import { bindings, defineConfig, triggers } from "cf/config";
import type { Job } from "./src/poll.ts";

export default defineConfig({
  worker: {
    name: "kotohiko",
    compatibilityDate: "2026-12-01",
    entrypoint: "src/index.ts",
    domains: process.env.KOTOHIKO_DOMAIN ? [process.env.KOTOHIKO_DOMAIN] : [],
    observability: {
      enabled: true,
    },
    env: {
      DB: bindings.d1({ name: "kotohiko" }),
      QUEUE: bindings.queue<Job>({ name: "kotohiko-jobs" }),
      SOCIALDATA_API_KEY: bindings.secret(),
      ENCRYPTION_KEY: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
      BETA_LIMIT: bindings.json(30),
    },
    triggers: [
      triggers.scheduled({ schedule: "*/15 * * * *" }),
      triggers.queue({ name: "kotohiko-jobs", maxConcurrency: 1 }),
    ],
  },
});

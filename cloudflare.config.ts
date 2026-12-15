import { bindings, defineConfig, triggers } from "cf/config";
import type { Job } from "./src/poll.ts";
import { REPORT_CRON } from "./src/report.ts";

const reportTo = process.env.KOTOHIKO_REPORT_TO;
const domain = process.env.KOTOHIKO_DOMAIN;
const notifyFrom = process.env.KOTOHIKO_NOTIFY_FROM;
const turnstileSiteKey = process.env.KOTOHIKO_TURNSTILE_SITE_KEY;

export default defineConfig({
  worker: {
    name: "kotohiko",
    compatibilityDate: "2026-12-01",
    entrypoint: "src/index.ts",
    domains: domain ? [domain] : [],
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
      ...(reportTo && domain
        ? {
            REPORT_EMAIL: bindings.sendEmail({ destinationAddress: reportTo }),
            REPORT_TO: bindings.json(reportTo),
            REPORT_FROM: bindings.json(`report@${domain}`),
          }
        : {}),
      ...(notifyFrom
        ? {
            RESEND_API_KEY: bindings.secret(),
            NOTIFY_FROM: bindings.json(notifyFrom),
          }
        : {}),
      ...(turnstileSiteKey
        ? {
            TURNSTILE_SITE_KEY: bindings.json(turnstileSiteKey),
            TURNSTILE_SECRET: bindings.secret(),
          }
        : {}),
    },
    triggers: [
      triggers.scheduled({ schedule: "*/15 * * * *" }),
      triggers.scheduled({ schedule: REPORT_CRON }),
      triggers.queue({ name: "kotohiko-jobs", maxConcurrency: 1 }),
    ],
  },
});

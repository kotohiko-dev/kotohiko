---

version: 1
slug: "src-web-ts"
primary_target: "src/web.ts"
related_targets: []
---

# Surface: sign-in and account dashboard (src/web.ts)

Mode: Operate. Audience: people who post on X and want their posts on Bluesky; they sign up once and return rarely. Task: sign in with a Bluesky app password, prove the X account with a bio code, then check status, pause or resume, sign out, or delete the account. Constraints: server-rendered with hono/html, inline CSS only, no external fonts or images, no client JS required, test-asserted strings unchanged.

## Direction contract

THESIS: A quiet, precise control panel where one glance answers "is my forwarding working?". It refuses the sky-blue rounded SaaS card that every cross-posting tool ships.

OWN-WORLD: Near-black ground (#08090a), panels one step lighter (#0f1011), hairline borders (#1c1d1f, #23252a), primary text #f7f8f8, secondary #8a8f98. One indigo accent (#5e6ad2) only for the primary action, links and focus. State colours carry meaning only: green Live, amber Waiting or Paused, red for errors and Delete. System sans with tight heading tracking, tabular numerals, 6px radii, no decorative shadows, no gradient text.

STORY: The visitor understands what Kotohiko does and what is stored, signs in, proves their X account, sees forwarding Live, and can pause, resume, sign out or delete without hunting.

FIRST VIEWPORT: Top bar: wordmark left, "Free beta" and a GitHub link right. Sign-in: a 400px column with heading, one-line promise, form and primary button above the fold. Dashboard: status pill and state heading, then a connection row "X @user → Bluesky @handle" (the row that will list more networks later), the facts, the primary control, then an Account panel of hairline rows.

FORM: The category standard (standing exit), at Linear's craft level, chosen by the user over five sketched directions. seed:afab133e1bbdc4af

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

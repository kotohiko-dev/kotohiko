---

version: 1
slug: "src-landing-ts"
primary_target: "src/landing.ts"
related_targets: []
---

# Surface: landing page at / (src/landing.ts)

Mode: Persuade. Audience: X users who arrive from Product Hunt or a shared link and want their posts on Bluesky without posting twice. Action: sign in with a Bluesky app password (the working form, in the first viewport). Proof: a real pair of screenshots, the same post on X and on Bluesky, supplied by the maintainer. Constraints: inherits DESIGN.md; server-rendered with hono/html; no external fonts or remote images; screenshots served by the Worker; no invented claims, user counts, or other networks.

## Direction contract

THESIS: The product proves itself in the first viewport: the same real post on both networks, timestamped a minute apart, next to the form that starts it. It refuses the headline-over-three-feature-cards page.

OWN-WORLD: DESIGN.md unchanged: near-black ground, hairline panels, one indigo accent for the primary action, green only for Live, system sans with tight display tracking, tabular figures, 6px radii.

STORY: The visitor learns what Kotohiko does in one line, sees it working, sees exactly what carries over and what does not, learns what is stored and that it is open source, and signs in, or goes to self-host it.

FIRST VIEWPORT: Top bar (wordmark; Free beta, GitHub, Sign in). Left column: display headline, one-line promise, the working sign-in form with the app-password note. Right column: the X and Bluesky screenshot pair, staggered and overlapping, captioned with their timestamps (12:29 AM on X, 12:30 AM on Bluesky). Below 900px the order is headline, screenshots (cropped to author, text, and the top of the image), form, with the handle field inside the first 390x844 viewport. Amended after the finish review: the example Live panel moved to How it works, because real timestamped plates are stronger first-viewport proof than example values, and the panel there shows what the visitor gets after step 3.

FORM: Dealt structure "the product is the hero" (lead of the roll, my list position 5), adapted so the primary action is the working form rather than a button. seed:66d0a160bc9798b6

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

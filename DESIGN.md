---
name: Kotohiko
description: Forward your X posts to Bluesky. A quiet, precise control panel on a near-black ground.
colors:
  accent: "#5e6ad2"
  accent-hover: "#4f5bc4"
  ink-ground: "#08090a"
  panel: "#0f1011"
  raised: "#141516"
  raised-hover: "#1a1b1d"
  hairline: "#1c1d1f"
  field-edge: "#23252a"
  hairline-strong: "#2a2c31"
  edge-hover: "#383b41"
  text: "#f7f8f8"
  text-soft: "#d0d6e0"
  muted: "#8a8f98"
  faint: "#7c8089"
  live: "#4cb782"
  wait: "#f2c94c"
  danger: "#eb5757"
  danger-fill: "#b93c3c"
  danger-fill-hover: "#c94646"
  danger-text: "#f2b8b8"
  on-accent: "#ffffff"
typography:
  display:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(36px, 5vw, 56px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  body-strong:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.55
    letterSpacing: "-0.01em"
  control:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  caption:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  md: "6px"
  lg: "10px"
  full: "999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
  page-top: "72px"
  band: "96px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-primary-block:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "40px"
    width: "100%"
  button-primary-link:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.raised-hover}"
  button-quiet:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "30px"
  button-quiet-hover:
    textColor: "{colors.text}"
  button-danger:
    backgroundColor: "{colors.danger-fill}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-danger-hover:
    backgroundColor: "{colors.danger-fill-hover}"
  input-text:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.md}"
  panel-row:
    padding: "10px 16px"
    height: "48px"
  status-pill:
    textColor: "{colors.text-soft}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "0 10px"
    height: "24px"
  proof-plate:
    rounded: "{rounded.lg}"
    width: "76%"
  proof-caption:
    textColor: "{colors.faint}"
    typography: "{typography.caption}"
  alert-error:
    textColor: "{colors.danger-text}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  code-block:
    backgroundColor: "{colors.ink-ground}"
    textColor: "{colors.text}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
---

# Design System: Kotohiko

## Overview

**Creative North Star: "The Quiet Control Panel"**

Kotohiko is a set-it-and-forget-it service, so every signed-in surface answers one question at a glance: is my forwarding working? The system answers with a near-black ground, panels one tonal step lighter, 1px hairlines, and a single indigo accent kept for the one action that matters on the screen. State is said with small coloured dots inside neutral pills, never with coloured surfaces.

It is the category standard for developer-grade tools, executed at Linear's craft level: one sans stack with tight negative tracking on headings, tabular numerals everywhere, 6px corners on controls and panels, lines and tonal steps instead of shadows. App screens are one narrow centred column (440px for forms, 600px for the dashboard and legal prose). The landing page widens to 1180px and lets real evidence do the persuading: the same post photographed on X and on Bluesky, a minute apart, beside the working sign-in form. It carries no colour from any single social network, because Kotohiko will connect more networks later.

It refuses the sky-blue, softly rounded SaaS card and the headline-over-three-feature-cards page. Pages are self-contained: inline CSS, one inline SVG (the route arrow), the mark served by the Worker as `/favicon.svg`, and raster images only when they are real product evidence served by the Worker itself.

**Key Characteristics:**

- Dark only (`color-scheme: dark`), near-black ground with one-step-lighter panels.
- One indigo accent for the primary action, the caret, selection and focus.
- State colour (green, amber, red) carries meaning only, at dot or text scale.
- Hairline-ruled panels of label/value rows; no decorative shadows, no gradients.
- One sans stack, tabular numerals, tight negative tracking that grows with size.
- 6px corners on every control and panel; 10px only on screenshot plates; full rounding only for pills, dots and step counters.
- Real screenshots as proof, framed by a hairline and separated by the ground colour, never by a shadow.

## Colors

A neutral near-black ladder with one cool indigo accent and three signal colours that only ever mean something.

### Primary

- **Signal Indigo** (accent): fills the primary button (Sign in with Bluesky, Verify, Resume, the closing landing link), the mark, the focus outline and input focus ring, the text caret, and text selection (at 45% alpha). It never fills a panel or tints a background.
- **Pressed Indigo** (accent-hover): hover state of the primary button only.

### Neutral

- **Ink Ground** (ink-ground): page background and scrollbar track; the inset well behind the verification code; the 8px outline that separates the front proof plate from the plate behind it.
- **Panel** (panel): panels and text inputs, one step above the ground.
- **Raised** (raised) and **Raised Hover** (raised-hover): the secondary button at rest and on hover.
- **Hairline** (hairline): dividers between panel rows, step rows and tick-list items; the top bar's bottom edge; the footer's and every landing band's top edge; the panel outline.
- **Field Edge** (field-edge): text input border at rest.
- **Strong Hairline** (hairline-strong): borders of controls (secondary and quiet buttons, pills, step counters, the dashed code well), the proof plate frame, input hover border, link underlines, scrollbar thumb. **Edge Hover** (edge-hover) is the secondary button's hover border.
- **Text** (text): headings, values, link text, input text.
- **Soft Text** (text-soft): form labels, step text, pill labels, landing column copy and tick items, legal prose; one notch below full text.
- **Muted** (muted): lead paragraphs, help text, row keys, small section headings, top-bar side items, the "Not forwarded" tick list, quiet button text.
- **Faint** (faint): placeholders, the input prefix, the route arrow, the idle dot, proof and demo captions, footer text.

### Signal (state only)

- **Live Green** (live): the Live dot and its pulse.
- **Waiting Amber** (wait): the Waiting and Paused dot.
- **Danger Red** (danger): error alert tint and border (8% and 35% alpha), the delete confirmation checkbox. **Danger Fill** (danger-fill, hover danger-fill-hover) is the deeper red behind white text on the Delete button, chosen so white text stays legible. **Danger Text** (danger-text) is alert copy.

### Named Rules

**The One Indigo Rule.** Indigo marks the single primary action on a screen plus focus, caret and selection. A screen never has two indigo buttons in view; Pause sits on a secondary button while Resume is primary. On the landing page the closing "Sign in with Bluesky" link repeats the hero action, far below it, and is never in the same viewport.

**The Signal Is a Dot Rule.** Green, amber and red appear as a 7px dot, a thin tinted alert, or the destructive button. They never colour a heading, a panel or a whole pill. A pill without a state (such as "Free beta") carries no dot at all.

## Typography

**Display Font:** system-ui (with -apple-system, Segoe UI, sans-serif)
**Body Font:** the same stack
**Label/Mono Font:** ui-monospace (with SF Mono, Menlo, monospace), for the verification code only

**Character:** One sans in a short ladder of steps, made precise by negative tracking that tightens as size grows (-0.01em to -0.035em) and tabular numerals everywhere so counts and times line up.

### Hierarchy

- **Display** (600, `clamp(36px, 5vw, 56px)`, 1.04, -0.035em, balanced wrapping): the landing headline only, set as two short sentences on two lines.
- **Headline** (600, 28px, 1.15, -0.025em, balanced wrapping): the one page heading on app and legal screens ("Forwarding is on"). Drops to 24px below 480px.
- **Title** (600, 24px, -0.02em, text colour): landing band headings ("What carries over", "How it works"), 24px above their content.
- **Subtitle** (600, 17px, -0.01em): headings inside legal prose.
- **Lead** (400, 17px, 1.55, muted, max 44ch): the one-line promise under the landing display. On app screens the lead stays at body size, muted, max 60ch.
- **Body** (400, 15px, 1.55): panel values (500 weight, right-aligned), step text, landing column copy (soft text, max 60ch), legal prose (max 65ch). Pretty wrapping on running text.
- **Body Strong** (600, 15px): the wordmark (-0.01em), landing column subheads, the example panel's title.
- **Control** (500, 14px): button labels.
- **Label** (400 or 500, 13px): form labels, help text, row keys, small muted section headings such as "Account" (500), top-bar side items, the quiet button.
- **Caption** (12px): pill labels (500), route network keys, step counter numerals, proof plate and demo captions, footer.
- **Code** (500, 17px mono, 0.02em): the bio verification code, selectable in one click.

### Named Rules

**The Sentence Case Rule.** Every label and heading is sentence case at its natural size. Nothing is uppercase or letter-spaced; no small label sits above a heading.

**The Tabular Rule.** `font-variant-numeric: tabular-nums` is set on the body, so every number in the system is tabular, including the timestamps in proof captions.

## Layout

A full-width top bar (14px 24px padding, hairline bottom edge) carries the wordmark left and quiet items right. A hairline-ruled footer is pushed to the bottom of the viewport.

**App column.** One centred column: 440px max for sign-in and verification, 600px for the dashboard and legal pages, 20px side padding. It starts 72px below the bar (56px on wide pages, 40px under 480px) and ends 64px above the footer.

**Landing.** A 1180px container with 72px 32px 32px padding (40px 20px 24px at 900px and below).

- **Hero:** a two-column grid of a flexible text column and a proof column up to 600px, 72px apart, laid out by grid areas: `"head proof" / "form proof"`, so the headline and the form share the left column while the proof spans both rows on the right. The form is capped at 400px. At 900px and below it becomes one column in reading order head, proof, form, 32px apart (24px at 600px and below), so the screenshots sit between the promise and the form and the handle field still reaches the first 390x844 viewport.
- **Bands:** every section after the hero is a full-width band that opens with a 1px hairline top border, 96px below the previous section (64px at 900px and below) and 40px of padding above its title. Band content is a two-column grid, 48px apart, collapsing to one column (40px apart) at 900px. The closing band adds 48px of bottom padding.

Spacing steps are 6, 8, 12, 16, 24, 32 and 48px, with 72px for page tops and column gaps and 96px between landing bands. Fields stack 16px apart, a form begins 32px under the lead (28px in the hero), panels and alerts sit 24px below what precedes them, and the Account section is set off by 48px. Rows inside panels are at least 48px tall with 10px 16px padding (10px 14px on small screens).

Breakpoints are 900px (landing goes single-column), 600px (proof plates crop), and 480px (bar tightens, top-bar handle hides, headline shrinks).

## Elevation & Depth

The system is flat. Depth comes from tonal layering (ground, panel, raised), 1px hairlines, and, where two things overlap, a band of the ground colour between them. The only shadows are functional: the 3px indigo focus ring on inputs, and the expanding pulse ring on the Live dot, which stops under reduced motion.

### Shadow Vocabulary

- **Input focus ring** (`box-shadow: 0 0 0 3px rgb(94 106 210 / 0.25)`): text inputs on keyboard focus, together with an indigo border.
- **Live pulse** (`0 0 0 0 → 0 0 0 7px rgb(76 183 130 / 0)` over 2.4s, `cubic-bezier(0.16, 1, 0.3, 1)`): the Live status dot only.

### Named Rules

**The Hairline Not Shadow Rule.** Separate things with a 1px hairline or one tonal step. A drop shadow under a panel, card, button or screenshot is outside this system.

**The Ground Gap Rule.** When one surface overlaps another, the front one is cut free with an 8px outline in the ground colour, as if the page shows through between them. This is how the Bluesky plate sits over the X plate; it replaces the shadow another system would use.

## Shapes

Every control and container (buttons, inputs, panels, alerts, the code well) shares one gently squared 6px corner. Screenshot plates take a softer 10px corner, matching the rounded cards they depict; nothing else uses it. Full rounding is reserved for small round things: pills, state dots, and numbered step counters. Borders are 1px solid hairlines; the only dashed border is the verification code well, which marks it as something to copy. The mark is an indigo tile (corner 15/64 of its size) holding a voice and its echo: a white dot with an arc opening outward on the left, and the same dot and arc mirrored at 50% white on the right, facing it. The solid pair is the original post, the faint pair the copy on the other network, so the mark stays true as more networks are added. It renders at 20px in the top bar and is the favicon; `docs/brand/` holds the SVG and 240px and 512px PNGs.

## Components

### Buttons

Restrained and compact; colour is spent on one button at most.

- **Shape:** gently squared (6px), 36px tall, 0 14px padding, 14px 500 labels.
- **Primary:** indigo fill, white text, transparent border. A full-width 40px block variant ends each form; a 40px link variant (0 16px) closes the landing page.
- **Hover / Focus:** 120ms ease-out background and border transitions; keyboard focus is a 2px indigo outline offset 2px.
- **Secondary:** raised fill with a strong hairline border; hover lifts one tonal step and brightens the border. Used for Pause.
- **Quiet:** 30px tall, transparent with a strong hairline border and muted 13px text that turns full white on hover. Used for Sign out in the top bar.
- **Danger:** deep red fill, white text, only behind an explicit confirmation checkbox inside the disclosed Delete account row.

### Pills

- **Style:** 24px tall, fully rounded, strong hairline border, no fill, soft-text 12px 500 label.
- **Status:** led by a 7px dot. Live (green, pulsing), Waiting or Paused (amber), Not connected (faint). Sits at the right of the page heading.
- **Note:** the same pill without a dot states a plain fact, such as "Free beta" in the landing top bar.

### Panels and Rows

- **Corner Style:** 6px.
- **Background:** panel tone, 1px hairline outline, no shadow.
- **Rows:** label/value pairs, muted 13px key left, 500-weight value right, at least 48px tall, separated by hairlines. Long handles wrap or truncate with an ellipsis rather than overflow.

### Route Row (signature)

The first row of the dashboard panel reads "X @user → Bluesky @handle": each end is a caption-sized network key over a 500-weight handle, joined by a faint 16px arrow. It is built to list more networks later.

### Proof Plates (signature)

Two real screenshots of the same post, staggered and overlapping. Each plate is 76% of the proof column (84% at 900px and below); the X plate sits top-left with its caption above, the Bluesky plate sits bottom-right, pulled up over the first by -20% (-24% at 900px, -14% at 600px), with its caption below and right-aligned. Each image has a 10px corner and a strong hairline frame; both images carry an 8px ground-colour outline instead of a shadow, which cuts whichever plate is in front free of the one behind. Bluesky is in front by default; hovering the X plate brings it forward: X moves 6px up-left, Bluesky moves 10px down-right and fades to 60%, over 420ms with `cubic-bezier(0.22, 1, 0.36, 1)`, and the layers swap 140ms in, mid-motion. Under reduced motion the layers swap without movement. Clicking or tapping a plate keeps it in front: each image is a label for a visually hidden radio, so the swap needs no script, works on touch screens, and works from the keyboard (arrow keys between the two radios, with a 2px indigo focus ring on the focused plate). Captions are faint 12px and name the network and its timestamp ("On X · 12:29 AM", "On Bluesky · 12:30 AM, forwarded by Kotohiko"), so the minute between them is the proof. At 600px and below each image crops to 16/9 from the top, keeping author, text and the top of the media.

### Example Panel

The real dashboard panel, reused with example values as a figure in a landing band: a head row with the panel title and a Live pill, the route row, and two label/value rows, captioned in faint 12px "with example values". Example data is always labelled as such.

### Bands and Lists

- **Band:** a full-width section opened by a hairline top border and a 24px title, holding a two-column grid.
- **Tick list:** unmarked list items in soft text, 9px vertical padding, each with a hairline top border; a muted variant lists what is not forwarded.

### Inputs / Fields

- **Style:** 40px tall, panel fill, field-edge border, 6px corner, 0 12px padding, faint placeholder. Labels sit 6px above in 13px soft text; help text below in 13px muted.
- **Prefix:** a faint "@" set inside the field for the X username.
- **Focus:** indigo border plus the 3px indigo ring; hover moves the border to the strong hairline.
- **Error:** a single alert above the form: thin red-tinted box with light red text, `role="alert"`.

### Steps

A numbered list of short instructions: each item is a 22px round hairline counter (12px muted numeral) beside soft text, items divided by hairlines.

### Navigation

The top bar is the only navigation: the mark plus "Kotohiko" wordmark as a home link, and on the right muted 13px items, 16px apart. Signed out on the landing page: the Free beta pill, GitHub, and an in-page Sign in link. Signed in: the handle and the quiet Sign out button.

## Do's and Don'ts

### Do:

- **Do** keep the ground near-black (ink-ground) with panels one step lighter (panel), separated by 1px hairlines.
- **Do** use indigo (accent) for exactly one primary action per viewport, plus focus, caret and selection.
- **Do** express state with a 7px dot in a neutral pill: green for Live, amber for Waiting or Paused, faint for idle.
- **Do** use 6px for every control and panel, 10px only for screenshot plates, and 999px only for pills, dots and counters.
- **Do** present facts as hairline-ruled label/value rows inside a panel, values right-aligned with tabular numerals.
- **Do** separate overlapping surfaces with an 8px ground-colour outline and a hairline frame.
- **Do** open each landing section with a full-width hairline and a 24px sentence-case title.
- **Do** caption real screenshots with network and timestamp, and label example data as example data.
- **Do** keep transitions to 120ms ease-out on colour and border (the proof plates' 420ms swap is the one exception), and stop the Live pulse under `prefers-reduced-motion`.
- **Do** keep pages self-contained: inline CSS, inline SVG, and rasters only when they are real evidence served by the Worker.

### Don't:

- **Don't** use a sky-blue, softly rounded SaaS card look, or any single network's brand colour.
- **Don't** add decorative drop shadows, gradients, or gradient text.
- **Don't** colour headings, panels or pill backgrounds with the signal colours.
- **Don't** load external fonts, icon fonts, CDNs, remote images or scripts.
- **Don't** set labels uppercase or letter-spaced, or put a small label above a heading.
- **Don't** build a landing section as a headline over three feature cards.

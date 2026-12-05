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
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.55
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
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
    fontWeight: 500
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  md: "6px"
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
    rounded: "{rounded.md}"
    height: "40px"
    width: "100%"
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

Kotohiko is a set-it-and-forget-it service, so every surface after sign-up exists to answer one question at a glance: is my forwarding working? The system answers with a near-black ground, panels one tonal step lighter, hairline borders, and a single indigo accent kept for the one action that matters on the screen. State is said with small coloured dots inside neutral pills, never with coloured surfaces.

The system is the category standard for developer-grade tools, executed at Linear's craft level: system sans with tight heading tracking, tabular numerals, 6px corners everywhere, 1px lines instead of shadows. Density is calm rather than packed: one narrow column (440px for forms, 600px for the dashboard) centred under a full-width top bar, with generous space above the heading. It deliberately carries no colour from any single social network, because Kotohiko will connect more networks later.

It refuses the sky-blue, softly rounded SaaS card that cross-posting tools ship, and it ships no external fonts, images or scripts: everything is inline CSS and two small inline SVGs (the mark and a route arrow).

**Key Characteristics:**

- Dark only (`color-scheme: dark`), near-black ground with one-step-lighter panels.
- One indigo accent for the primary action, the caret, selection and focus.
- State colour (green, amber, red) carries meaning only, at dot or text scale.
- Hairline-ruled panels of label/value rows; no decorative shadows, no gradients.
- System sans, tabular numerals, tight negative tracking on headings.
- A single 6px radius for every rectangle; full rounding only for pills, dots and step counters.

## Colors

A neutral near-black ladder with one cool indigo accent and three signal colours that only ever mean something.

### Primary

- **Signal Indigo** (accent): fills the primary button (Sign in, Verify, Resume), the mark, the focus outline and input focus ring, the text caret, and text selection (at 45% alpha). It never fills a panel or tints a background.
- **Pressed Indigo** (accent-hover): hover state of the primary button only.

### Neutral

- **Ink Ground** (ink-ground): page background and the scrollbar track; also the inset well behind the verification code.
- **Panel** (panel): panels and text inputs, one step above the ground.
- **Raised** (raised) and **Raised Hover** (raised-hover): the secondary button at rest and on hover.
- **Hairline** (hairline): the dividers between panel rows, step rows, the top bar's bottom edge, the footer's top edge, and the panel outline.
- **Field Edge** (field-edge): text input border at rest.
- **Strong Hairline** (hairline-strong): borders of controls (secondary and quiet buttons, pills, step counters, the dashed code well), input hover border, link underlines, scrollbar thumb. **Edge Hover** (edge-hover) is the secondary button's hover border.
- **Text** (text): headings, values, link text, input text.
- **Soft Text** (text-soft): form labels, step text, pill labels; one notch below full text.
- **Muted** (muted): lead paragraphs, help text, row keys, section headings, top-bar secondary items, quiet button text.
- **Faint** (faint): placeholders, the input prefix, the route arrow, the idle dot, footer text.

### Signal (state only)

- **Live Green** (live): the Live dot and its pulse.
- **Waiting Amber** (wait): the Waiting and Paused dot.
- **Danger Red** (danger): error alert tint and border (8% and 35% alpha), the delete confirmation checkbox. **Danger Fill** (danger-fill, hover danger-fill-hover) is the deeper red behind white text on the Delete button, chosen so white text stays legible. **Danger Text** (danger-text) is alert copy.

### Named Rules

**The One Indigo Rule.** Indigo marks the single primary action on a screen plus focus, caret and selection. A screen never has two indigo buttons; Pause sits on a secondary button while Resume is primary.

**The Signal Is a Dot Rule.** Green, amber and red appear as a 7px dot, a thin tinted alert, or the destructive button. They never colour a heading, a panel or a whole pill.

## Typography

**Display Font:** system-ui (with -apple-system, Segoe UI, sans-serif)
**Body Font:** the same system stack
**Label/Mono Font:** ui-monospace (with SF Mono, Menlo, monospace), for the verification code only

**Character:** One native sans in a few tight steps, made precise by negative tracking on headings and tabular numerals everywhere so counts and times line up.

### Hierarchy

- **Display** (600, 28px, 1.15, -0.025em, balanced wrapping): the one page heading that states the situation ("Forwarding is on"). Drops to 24px below 480px.
- **Title** (600, 15px, -0.01em): the wordmark in the top bar.
- **Body** (400, 15px, 1.55): lead paragraphs (muted, max 60ch, pretty wrapping), panel values (500 weight, right-aligned), alert and step text.
- **Control** (500, 14px): button labels.
- **Label** (400 or 500, 13px): form labels, help text, row keys, section headings such as "Account" (500, muted, sentence case), top-bar side items, the quiet button.
- **Caption** (500, 12px): pill labels, the small network key above each end of the route row, step counters, footer.
- **Code** (500, 17px mono, 0.02em): the bio verification code, selectable in one click.

### Named Rules

**The Sentence Case Rule.** Every label and heading is sentence case at its natural size. Section headings are small muted text, never uppercase or letter-spaced.

**The Tabular Rule.** `font-variant-numeric: tabular-nums` is set on the body, so every number in the system is tabular.

## Layout

A full-width top bar (14px 24px padding, hairline bottom edge) carries the wordmark left and up to two quiet items right. Below it, one centred column: 440px max for sign-in and verification, 600px for the dashboard, with 20px side padding. The column starts 72px below the bar (56px on the dashboard, 40px under 480px) and ends 64px above a hairline-ruled footer that is pushed to the bottom of the viewport.

Spacing steps are 6, 8, 12, 16, 24, 32 and 48px. Fields stack 16px apart, a form begins 32px under the lead, panels and alerts sit 24px below what precedes them, and the Account section is set off by 48px. Rows inside panels are at least 48px tall with 10px 16px padding (10px 14px on small screens). One breakpoint at 480px tightens the bar, hides the handle in the top bar, and shrinks the display heading.

## Elevation & Depth

The system is flat. Depth comes from tonal layering (ground, panel, raised) and 1px hairlines. The only shadows are functional: the 3px indigo focus ring on inputs, and the expanding pulse ring on the Live dot, which stops under reduced motion.

### Shadow Vocabulary

- **Input focus ring** (`box-shadow: 0 0 0 3px rgb(94 106 210 / 0.25)`): text inputs on keyboard focus, together with an indigo border.
- **Live pulse** (`0 0 0 0 → 0 0 0 7px rgb(76 183 130 / 0)` over 2.4s, `cubic-bezier(0.16, 1, 0.3, 1)`): the Live status dot only.

### Named Rules

**The Hairline Not Shadow Rule.** Separate things with a 1px hairline or one tonal step. A drop shadow under a panel, card or button is outside this system.

## Shapes

Every rectangle (buttons, inputs, panels, alerts, the code well) shares one gently squared 6px corner. Full rounding is reserved for small round things: status pills, state dots, and the numbered step counters. Borders are 1px solid hairlines; the only dashed border is the verification code well, which marks it as something to copy. The mark is a 20px indigo tile with a 5px corner.

## Components

### Buttons

Restrained and compact; colour is spent on one button at most.

- **Shape:** gently squared (6px), 36px tall, 0 14px padding, 14px 500 labels.
- **Primary:** indigo fill, white text, transparent border. Full-width 40px "block" variant ends each form.
- **Hover / Focus:** 120ms ease-out background and border transitions; keyboard focus is a 2px indigo outline offset 2px.
- **Secondary:** raised fill with a strong hairline border; hover lifts one tonal step and brightens the border. Used for Pause.
- **Quiet:** 30px tall, transparent with a strong hairline border and muted 13px text that turns full white on hover. Used for Sign out in the top bar.
- **Danger:** deep red fill, white text, only behind an explicit confirmation checkbox inside the disclosed Delete account row.

### Status Pill

- **Style:** 24px tall, fully rounded, strong hairline border, no fill, soft-text 12px label led by a 7px dot.
- **State:** Live (green dot with pulse), Waiting or Paused (amber dot), Not connected (faint dot). It sits at the right of the page heading.

### Panels and Rows

- **Corner Style:** 6px.
- **Background:** panel tone, 1px hairline outline, no shadow.
- **Rows:** label/value pairs, muted 13px key left, 500-weight value right, at least 48px tall, separated by hairlines. Long handles wrap or truncate with an ellipsis rather than overflow.

### Route Row (signature)

The first row of the dashboard panel reads "X @user → Bluesky @handle": each end is a caption-sized network key over a 500-weight handle, joined by a faint 16px arrow. It is built to list more networks later.

### Inputs / Fields

- **Style:** 40px tall, panel fill, field-edge border, 6px corner, 0 12px padding, faint placeholder. Labels sit 6px above in 13px soft text; help text below in 13px muted.
- **Prefix:** a faint "@" set inside the field for the X username.
- **Focus:** indigo border plus the 3px indigo ring; hover moves the border to the strong hairline.
- **Error:** a single alert above the form: thin red-tinted box with light red text, `role="alert"`.

### Steps

A numbered list of short instructions: each item is a 22px round hairline counter (12px muted numeral) beside soft text, items divided by hairlines.

### Navigation

The top bar is the only navigation: the mark plus "Kotohiko" wordmark as a home link, and on the right muted 13px items (beta note and GitHub link signed out; the handle and the quiet Sign out button signed in).

## Do's and Don'ts

### Do:

- **Do** keep the ground near-black (ink-ground) with panels one step lighter (panel), separated by 1px hairlines.
- **Do** use indigo (accent) for exactly one primary action per screen, plus focus, caret and selection.
- **Do** express state with a 7px dot in a neutral pill: green for Live, amber for Waiting or Paused, faint for idle.
- **Do** use one 6px radius for every rectangle and 999px only for pills, dots and counters.
- **Do** present facts as hairline-ruled label/value rows inside a panel, values right-aligned with tabular numerals.
- **Do** keep transitions to 120ms ease-out on colour and border, and stop the Live pulse under `prefers-reduced-motion`.
- **Do** keep everything self-contained: system fonts, inline CSS, inline SVG.

### Don't:

- **Don't** use a sky-blue, softly rounded SaaS card look, or any single network's brand colour.
- **Don't** add decorative drop shadows, gradients, or gradient text.
- **Don't** colour headings, panels or pill backgrounds with the signal colours.
- **Don't** load external fonts, icon fonts, images or scripts.
- **Don't** set small labels uppercase or letter-spaced above headings; section headings are sentence-case 13px muted text.

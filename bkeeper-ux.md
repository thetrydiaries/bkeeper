# bkeeper — UX & Design Spec

**Last Updated:** 2026-05-14  
**Scope:** Build 1  
**App name:** bkeeper  
**Domain:** bkeeper.app  

---

## Design Direction

**One-liner:** A dark room where your best footage finally gets to breathe.

**Aesthetic:** Cinematic dark mode with a single warm amber accent. Looks and feels like a pro tool — not a dashboard, not a consumer app. The beekeeper metaphor lives in the details, not the costume.

**The unforgettable thing:** Full-bleed photos with disappearing UI chrome during review. The footage takes over the screen. Everything else steps back.

---

## Colour

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-base` | `#0F0E0D` | App background — warm near-black, not cold |
| `--bg-surface` | `#1A1917` | Cards, modals, bottom sheets |
| `--bg-elevated` | `#242220` | Hover states, active cells |
| `--accent` | `#F5A623` | Primary action, keep confirmation glow, logo mark |
| `--accent-dim` | `#F5A62330` | Subtle amber tint for selected states |
| `--text-primary` | `#F0EDE8` | Body text — warm off-white, never pure white |
| `--text-secondary` | `#8C8580` | Labels, metadata, secondary copy |
| `--text-disabled` | `#4A4744` | Inactive states |
| `--skip-red` | `#E05252` | Skip confirmation — used once, sparingly |
| `--maybe-blue` | `#6B8CFF` | Maybe confirmation — used once, sparingly |
| `--border` | `#2E2B28` | Dividers, card borders |

**Rules:**
- Amber is the only accent. Never use it for more than one thing per screen.
- No gradients except a subtle vignette on full-bleed photos during review.
- Backgrounds have warmth — `#0F0E0D` reads amber-black, not blue-black.

---

## Typography

| Role | Font | Weight | Notes |
|------|------|--------|-------|
| Display / landing headline | Fraunces | 700 italic | Editorial, distinctive — not techy |
| UI / body | DM Sans | 400, 500 | Clean, legible at small sizes on mobile |
| Metadata / tags | DM Mono | 400 | Scores, tag labels only |

**Rules:**
- Lowercase "bkeeper" always — wordmark and in-app references
- No all-caps except tag chips
- Tight tracking on display text (`letter-spacing: -0.03em`)
- Generous line-height on body (`1.6`)

---

## Logo

**Wordmark:** `bkeeper` — DM Sans 500, lowercase, `--text-primary`  
**Mark:** A single hexagon outline with a minimal shutter/aperture shape inside. Works at 16px (favicon) through 512px (app icon).  
**Icon background:** `--accent` amber on `--bg-base` dark for app icon. Inverted (dark on amber) as an alternative.  
**Don't:** Add a bee. Don't add honeycomb texture to the mark itself. Keep it geometric and restrained.

---

## Layout & Spacing

- **Base unit:** 4px
- **Mobile base width:** 375px — design here first, everything else is secondary
- **Safe area:** Always respect iOS/Android safe area insets (especially bottom)
- **Touch targets:** Minimum 44×44px for any interactive element
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64px

---

## Screens

### 1. Onboard
- Single column, centred content
- Logo mark at top, large
- One input: Anthropic API key (password field, show/hide toggle)
- Cost estimate below input: `"~200 photos ≈ $0.30"` in `--text-secondary`
- Primary CTA: `"Connect Google Photos →"` — amber button, full width
- Link to Anthropic console (opens external) — understated, `--text-secondary`
- No illustrations. No hero image. Just type and one button.

### 2. Connect (Google OAuth)
- Centred layout
- Brief reassurance copy: what scope is requested, what is never stored
- Google OAuth button — use Google's official button component
- Below: one-line privacy note in `--text-secondary`

### 3. Review (the main screen)
This is the product. Everything else is setup.

**Full-bleed photo:**
- Photo fills 100vw × 100dvh
- Subtle dark vignette overlay (bottom 40%) so UI chrome is legible
- No borders, no padding, no card container

**UI chrome (disappears on swipe):**
- Top bar: photo count progress (`34 / 412`) + AI score badge (`8.4 ✦`) — floated over image
- Bottom bar: three action buttons — Skip / Maybe / Keep
  - Skip: left, `--skip-red` icon
  - Maybe: centre, `--maybe-blue` icon  
  - Keep: right, `--accent` amber icon
- Tags row above action bar: up to 3 tag chips + mood chip

**Swipe gestures:**
- Swipe right → Keep (amber glow flash full-screen)
- Swipe left → Skip (red flash, card exits left)
- Swipe down → Maybe (blue flash)
- Keyboard: `→` keep, `←` skip, `↓` maybe

**Keep confirmation:**
- Full-screen amber glow (opacity flash, ~200ms) — not a toast, not a checkmark. A glow.
- Card animates out in the direction of the swipe

**Loading state (AI tagging in background):**
- Subtle pulsing amber border on card while tagging in progress
- Score badge shows `···` until ready

### 4. Library
- Grid layout — tight square grid (hexagonal cell arrangement deferred to Build 2)
- Each cell: photo thumbnail, score badge overlay (bottom right), mood colour dot (top left)
- Filter bar (sticky top): tag chips + mood pills — horizontal scroll, no wrapping
- Tap a photo: full-screen preview with all tags, score, keep/refile options
- Empty state: "Nothing kept yet — head back to Review" with arrow

### 5. Processing / Progress
- Not a separate screen — lives as a persistent bottom drawer during tagging
- Shows: `Tagging your library… 47 / 412` with a thin amber progress bar
- Tap to expand: shows queue, estimated cost so far, pause button
- Never blocks the Review screen — user can review already-tagged photos while more are being processed

---

## Motion

**Philosophy:** One well-orchestrated moment beats scattered micro-interactions. Reserve motion for the two moments that matter most — the swipe and the keep confirmation.

| Interaction | Animation |
|-------------|-----------|
| App load | Logo mark fades in, then wordmark slides up — 400ms total |
| Photo transition | Card exits in swipe direction, next card scales up from 0.95 → 1 |
| Keep confirmation | Amber glow overlay, opacity 0 → 0.4 → 0, 200ms |
| Skip confirmation | Red flash, 150ms |
| Tag chip appear | Staggered fade-in from bottom, 20ms delay per chip |
| Screen transitions | Slide (horizontal for forward flow, fade for back) |

**Rules:**
- Nothing bounces
- No spring physics on the swipe — linear feel, like a physical card
- Respect `prefers-reduced-motion` — all animations off if set

---

## Component Patterns

**Tag chip:**
- Background: `--bg-elevated`
- Text: `--text-secondary`, DM Mono 400, 11px, uppercase
- Border: `--border`
- Selected: `--accent-dim` background, `--accent` text

**Score badge:**
- `--bg-surface` background, 70% opacity (blur backdrop if supported)
- `--accent` text, DM Mono 500
- Format: `8.4 ✦` (star glyph, not emoji)

**Primary button:**
- Background: `--accent`
- Text: `#0F0E0D` (dark on amber — high contrast)
- Border radius: 10px
- Height: 52px on mobile

**Bottom sheet:**
- `--bg-surface` background
- Drag handle: `--border` colour, centred
- Respects safe area bottom inset

---

## PWA / Install

- `theme-color`: `#0F0E0D`
- Splash screen background: `#0F0E0D` with centred amber logo mark
- App icon: amber hexagon mark on dark background
- Display mode: `standalone`
- Orientation: `portrait` locked in Build 1

---

## Accessibility

- All interactive elements meet 4.5:1 contrast ratio minimum
- Tap targets minimum 44×44px
- Swipe actions always have button fallbacks
- Focus rings: amber `--accent` outline on keyboard focus
- Screen reader labels on all icon-only buttons

---

## What this is NOT

- Not a dashboard — no charts, no analytics panels, no stat cards in the main flow
- Not playful or bubbly — no rounded-everything, no emoji as UI, no confetti
- Not enterprise — no data tables, no sidebars, no nav rails
- The honeycomb is a subtle nod, not a theme park

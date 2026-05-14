---
name: bkeeper project context
description: Core facts about the bkeeper PWA — stack, design system, constraints
type: project
---

Build 1 of bkeeper — a client-side-only React + Vite PWA for AI-tagging a personal b-roll library from Google Photos.

**Why:** Solo founder solving their own problem first, share with friends once working.

**How to apply:** Never suggest backend, database, user accounts, or server storage. All metadata lives in localStorage only. API key and token never leave the browser.

**Stack:**
- React 18 + Vite 6 + TailwindCSS 3 + vite-plugin-pwa
- No router dependency — screen state managed in App.jsx via useState
- Google Identity Services (GIS) for OAuth token flow (photoslibrary.readonly scope)
- Anthropic claude-sonnet-4-20250514 for vision tagging (BYOK model)
- Hosting: Vercel free tier

**File structure:**
- src/App.jsx — state-based router (onboard → connect → review → library)
- src/screens/ — Onboard, Connect, Review, Library
- src/lib/ — storage.js (localStorage), googlePhotos.js, claudeTag.js
- src/components/ — HexLogo, TagChip, ScoreBadge

**Design system (from bkeeper-ux.md):**
- bg-base #0F0E0D, accent #F5A623 (amber), skip-red #E05252, maybe-blue #6B8CFF
- Fonts: Fraunces (display/italic), DM Sans (UI), DM Mono (metadata)
- Mobile-first 375px, touch-none on Review card, safe-area insets respected

**One critical env var:** VITE_GOOGLE_CLIENT_ID (set in .env, add domain to Google Cloud Console authorized origins)

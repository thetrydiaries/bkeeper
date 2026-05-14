# B-Roll Sorter — Claude Code context

## What this is
A client-side PWA that helps solo content creators build their own b-roll library by sorting and AI-tagging their Google Photos. No backend. No data stored on any server. Users bring their own Anthropic API key.

## Current build
**Build 1** — Solve the founder's own problem first. Google Photos only. Mobile-first. Share with a small circle of friends once working. Do not add Build 2 features without asking.

## Core constraints (never violate these)
- Anthropic API key lives in localStorage only — never logged, never sent anywhere except api.anthropic.com
- Google Photos access token: client-side only, never logged, never sent to any server
- No backend server, no database, no user accounts
- All metadata (tags, scores, keep/skip decisions) stored in localStorage only
- Photos are never uploaded or stored — only their URLs passed to the Claude API

## Stack
- React + Vite + TailwindCSS
- PWA (vite-plugin-pwa)
- Google OAuth (photoslibrary.readonly scope only)
- Anthropic claude-sonnet-4-20250514 for vision tagging
- Hosting: Vercel (free tier, auto-deploy from GitHub)
- Analytics: Plausible (privacy-friendly, no cookies)

## UX priority
Mobile-first. Every screen must work at 375px with one thumb. The review flow should feel like scrolling a camera roll — not like a dashboard. Full-bleed photos. Fast swipe gestures. Keyboard shortcuts on desktop are secondary.

## File structure
```
src/
  screens/       — Onboard, Connect, Review, Library
  lib/           — googlePhotos.js, claudeTag.js, storage.js
  components/    — shared UI components
```

## Claude vision prompt (use exactly, do not change)
```
Analyse this photo for b-roll potential. Reply in JSON only:
{"score":1-10,"tags":["max 3 from: nature,sky,food,people,city,lifestyle,abstract,water,architecture"],"mood":"calm|dramatic|golden-hour|bright|moody|neutral","flag":"none|blurry|duplicate-likely"}
No other text.
```

## API call rules
- Queue Claude vision calls — max 5 concurrent, never flood
- Show cost estimate before processing starts ("~200 photos ≈ $0.30")
- Handle API errors gracefully — never show raw error to user

## Code style
- Small, single-purpose components
- No unnecessary dependencies — check if native browser API works first
- Mobile-first CSS (375px base)
- Functional components + hooks only, no class components
- Descriptive variable names over comments

## What we are NOT building (Build 1)
- Video or image editor (CapCut and Canva do this)
- Backend or server-side processing
- User accounts or authentication beyond Google OAuth
- iCloud or native device camera roll support (Build 2+)
- Native iOS/Android app (Build 3)
- Community or shared library features
- Payment or subscription system

# PRD: B-Roll Sorter — Build your own b-roll library, AI-tagged

**Status:** Draft  
**Owner:** Solo founder  
**Last Updated:** 2026-05-14  
**Target Release:** Build 1 — 8 weeks from start  
**Distribution:** BYOK (Bring Your Own Keys) — open tool, free to use  
**Model:** No backend, no data stored, runs entirely client-side  

---

## Problem

Solo content creators and hobbyist shooters accumulate tens of thousands of photos and videos on their phones but can never find the right clip when they need it. They scroll manually through their camera roll, favourite things randomly, or import everything into CapCut and sort on the fly. Good footage sits unused. Creators default to AI-generated or stock content instead of their own.

The tool that should exist — lightweight, mobile-friendly, AI-powered personal b-roll library — doesn't exist yet.

---

## Evidence

**Validated:**
- ✅ Upvoted feature requests on OpusClip and Content Hero asking for "let me upload my own b-roll library and have AI tag it" — both marked planned, neither built
- ✅ Friend research (3 creators, real behaviour):
  - Samsung Flip user: scrolls through native phone album to find clips — no organisation system
  - Creator 2: "I'd find a video format I like, save it as inspiration, then film to replicate — or film randomly and import all into CapCut and live edit"
  - Full-time TikToker: "just records literally everyday life and in CapCut just scrolls through videos"
- ✅ Existing tools fall into enterprise (Iconik, Frame.io), professional/complex (Peakto, Mac-only, $10–25/mo), or AI generators that bypass your own clips entirely
- ✅ Founder experience is a direct proxy for Build 1 user — 10,000+ photos in Google Photos, same pain

**Assumed:**
- ⚠️ BYOK model is acceptable friction for early adopters — validate with first 20 users
- ⚠️ Build 2 users will connect Google Photos even if their primary storage is native camera roll — validate at friend beta

---

## Success Criteria

### Build 1 — Founder dogfood (weeks 1–8)
| Metric | Target |
|--------|--------|
| Founder uses it on own library (10,000+ photos) | ✅ Working end-to-end |
| Shared with friends — completes onboarding | 5+ friends |
| Qualitative: "this saved me time" | 3+ unprompted |

### Build 2 — Wider sharing (weeks 8–16)
| Metric | Target |
|--------|--------|
| Users completing onboarding (API key + Google Photos) | 50 |
| % reviewing at least 100 photos in first session | > 40% |
| Return users within 2 weeks | > 30% |
| Organic shares / referrals | 10+ |

---

## Personas

**Build 1 — The founder (you)**  
Google Photos user with 10,000+ photos. Shoots nature, landscapes, skies, lifestyle, people (no faces). Wants to build a personal b-roll library from existing footage. Technically comfortable, wants the tool to work naturally on mobile.

**Build 2 — The casual creator (friends + wider)**  
Shoots everyday life on their phone. Mix of iPhone and Android. Some use Google Photos, some don't. Think in terms of "finding a clip" not "managing a library." Framing that resonates: *build your own b-roll library* — a personal stock footage collection from your own life. Uses CapCut or Canva to edit; this tool is not an editor.

**Not the target (yet):**  
Creators whose workflow is entirely capture → CapCut immediately. That's a different product — triage at capture time, not library organisation. Build 3+.

---

## Proposed Solution

A client-side PWA that:

1. Connects to Google Photos via OAuth (read-only)
2. Uses the user's own Anthropic API key to run Claude vision on each photo/video
3. Tags each item: b-roll score (1–10), subject tags, mood, blurry/duplicate flag
4. Presents a mobile-first swipe review UI — keep, skip, maybe
5. Builds a curated b-roll library view of kept shots, filterable by tag and mood

No data stored on any server. No backend. Photos never leave the user's own Google–Anthropic session.

### UX priority — mobile-first, feels native

The review experience must feel as natural as scrolling a camera roll. Design for one thumb, 375px base, full-bleed photo display. Keyboard shortcuts on desktop as a secondary affordance. This is not a dashboard — it's a triage flow.

### User Stories

**Story 1 — Onboarding (Build 1)**
- As a Google Photos user with thousands of photos
- I want to connect my library and paste my Anthropic key once
- So that I can start triaging without any complicated setup

**Story 2 — AI triage (Build 1)**
- As a user with 10,000+ photos
- I want the AI to score and tag everything in the background
- So that I only spend time reviewing shots actually worth keeping

**Story 3 — Review session (Build 1)**
- As a creator preparing content
- I want to swipe keep/skip through AI-recommended shots filtered by mood or tag
- So that I can build a themed b-roll collection in 15 minutes

**Story 4 — Shareable (Build 2)**
- As someone who found this useful
- I want to share a link with friends who can set it up themselves
- So that they can build their own personal b-roll library too

---

## Non-Goals (explicit)

- NOT a video or image editor — CapCut and Canva already do this
- NOT a stock footage marketplace or community library (future phase)
- NOT storing any user data, photos, or metadata on any server — ever
- NOT supporting iCloud or native device camera roll in Build 1 (Google Photos only)
- NOT building a native iOS/Android app in Build 1
- NOT targeting creators whose workflow is entirely capture → CapCut (different product)

---

## Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Frontend | React + Vite PWA | Fast to ship, mobile-friendly, installable |
| Auth | Google OAuth (photoslibrary.readonly) | Read-only, minimal scope |
| AI | Anthropic Claude API (user's own key) | Vision tagging; user pays ~$0.30/200 photos |
| Storage | Browser localStorage only | No backend, zero data liability |
| Hosting | Vercel free tier | Zero cost, auto-deploys from GitHub |
| Analytics | Plausible | Privacy-friendly, no cookie banner, $9/mo |
| Payments | None in Build 1 | Free tool for brand building |

**Running cost to founder: ~$9/mo (Plausible only)**

---

## Build Phases

### Build 1 — Founder dogfood, shareable with friends (weeks 1–8)

**Weeks 1–4: Core triage loop**
```
1. Vite + React PWA scaffold, mobile-first (375px base)
2. Google OAuth flow (photoslibrary.readonly scope only)
3. Onboarding: paste Anthropic API key → localStorage
4. Fetch photos from Google Photos API in batches
5. Queue-based Claude vision tagger (3–5 concurrent, no flooding)
6. Store scored metadata in localStorage — never the photos
7. Show cost estimate before processing ("~200 photos ≈ $0.30")
```

**Weeks 4–6: Review UI**
```
8. Full-bleed mobile swipe UI — keep / skip / maybe
9. Keyboard shortcuts for desktop (→ keep, ← skip, ↓ maybe)
10. Filter by tag, mood, score range
11. B-roll library view — kept shots only
12. Progress bar: X of Y reviewed
13. Export: create Google Photos album from kept shots
```

**Weeks 6–8: Polish + shareability**
```
14. Landing page — clear BYOK onboarding ("get your free API key in 5 mins")
15. Guided "how to get your Anthropic API key" flow with screenshots
16. PWA install prompt (Add to Home Screen)
17. Plausible analytics — track onboarding funnel drop-off
18. Share button for friend distribution
```

**Claude vision prompt — use exactly, do not change:**
```
Analyse this photo for b-roll potential. Reply in JSON only:
{"score":1-10,"tags":["max 3 from: nature,sky,food,people,city,lifestyle,abstract,water,architecture"],"mood":"calm|dramatic|golden-hour|bright|moody|neutral","flag":"none|blurry|duplicate-likely"}
No other text.
```

### Build 2 — Wider audience (weeks 8–16)

Framing shifts from personal tool to shareable product: "build your own b-roll library."

```
19. Refined onboarding for non-technical users
20. Android file picker (File System Access API) — friends not on Google Photos
21. Batch size options ("quick sort: top 500" vs "full library")
22. Improved library view — grid, list, filter combos
23. Optional: one-time payment gate via Gumroad (post-validation only)
24. Build-in-public blog post / "how I built this" content
```

### Build 3 — Native app (month 6+, only if Build 2 validated)
```
25. React Native — direct camera roll access via expo-media-library
26. iPhone camera roll support (the native experience Apple requires a native app for)
27. Background triage — process overnight while phone charges
28. App Store distribution
```

---

## Dependencies

| Dependency | What's needed | Risk |
|------------|---------------|------|
| Google Photos API | OAuth app in Google Cloud Console | Medium — do this on day 1 |
| Google OAuth verification | Required beyond 100 users | Medium — submit as soon as MVP is live, takes 4–6 weeks |
| Anthropic API | User provides own key | Low |
| Vercel | Free hosting, GitHub connected | Low |

**Critical path:** Google Cloud project + OAuth client ID. Do this before opening Claude Code.

---

## Pre-Build Checklist

- [ ] Decide on name + buy domain (~$15 Namecheap)
- [ ] Google Cloud project — enable Photos Library API, get OAuth client ID
- [ ] GitHub repo created, CLAUDE.md committed to root
- [ ] Vercel account connected to GitHub repo (auto-deploys on push)
- [ ] Plausible account, domain added
- [ ] Personal Anthropic API key for testing (separate from users)
- [ ] Beehiiv newsletter set up — capture emails from day one
- [ ] Post on social: "building something" — start audience before you have anything to show

---

## Risks

| Risk | Type | Impact | Mitigation |
|------|------|--------|------------|
| BYOK friction kills Build 2 adoption | Usability | High | 3-step visual guide + direct Anthropic console link + cost estimate upfront |
| Friends not on Google Photos | Value | High | Validate at friend beta; Android file picker as Build 2 fallback |
| Google OAuth verification delays scale | Feasibility | Medium | Submit verification the day MVP goes live |
| Claude API cost surprises users | Viability | Medium | Show "~$0.30 for 200 photos" before processing starts |
| Safari/iOS PWA restrictions | Feasibility | Medium | Accepted limitation for Build 1; native app is the fix in Build 3 |
| Vibe-coded debt compounds | Longevity | Medium | Vibe audit after each build — paste codebase, ask Claude to find inconsistencies |

---

## Open Questions

| Question | Assumption | How to Validate |
|----------|-----------|-----------------|
| Will friends connect Google Photos if they don't use it? | Some will for this tool | Ask during friend beta |
| What score threshold feels right? | 6/10 default | Test on own library first, adjust before sharing |
| Review all photos or AI-recommended only? | Recommended (7+) | Watch own usage in Build 1 |
| Will BYOK friction kill Build 2 growth? | Acceptable for early adopters | Watch drop-off in Plausible |

---
```

---

## Sign-off

| Role | Status |
|------|--------|
| Product (you) | ⬜ Review & approve |
| Engineering (Claude Code) | ⬜ Scaffold confirmed |
| Design | ⬜ Mobile wireframes — Build 2 |

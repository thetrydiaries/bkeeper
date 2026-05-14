import { useState, useEffect, useRef, useCallback } from 'react'
import { fetchPhotos, photoUrl } from '../lib/googlePhotos'
import { tagPhoto, estimateCost } from '../lib/claudeTag'
import { getApiKey, setPhotoMeta, getAllMeta } from '../lib/storage'
import ScoreBadge from '../components/ScoreBadge'
import TagChip from '../components/TagChip'

const BATCH      = 50
const LOOKAHEAD  = 15
const SWIPE_MIN  = 80

const FLASH_COLOR = { keep: '#F5A623', skip: '#E05252', maybe: '#6B8CFF' }

export default function Review({ accessToken, photos, setPhotos, onLibrary }) {
  const [idx, setIdx]               = useState(0)
  const [nextToken, setNextToken]   = useState(null)
  const [loading, setLoading]       = useState(true)
  const [meta, setMeta]             = useState({})    // id → tag data + decision
  const [taggedCount, setTaggedCount] = useState(0)
  const [flash, setFlash]           = useState(null)  // 'keep' | 'skip' | 'maybe'
  const [cardPos, setCardPos]       = useState({ x: 0, y: 0, op: 1 })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [error, setError]           = useState('')
  const [confirmed, setConfirmed]   = useState(false) // user approved tagging cost
  const [skipTagging, setSkipTagging] = useState(false)

  const touchOrigin = useRef(null)
  const tagging     = useRef(new Set())
  const apiKey      = getApiKey()

  // Init: load cached metadata, find first unreviewed photo
  useEffect(() => {
    const saved = getAllMeta()
    setMeta(saved)
    setTaggedCount(Object.values(saved).filter(m => m.score != null).length)

    if (photos.length > 0) {
      const first = photos.findIndex(p => !saved[p.id]?.decision)
      setIdx(first >= 0 ? first : photos.length)
      setLoading(false)
    } else {
      loadBatch(null)
    }
  }, [])

  // Tag photos ahead of the current one — only after user confirms cost
  useEffect(() => {
    if (!confirmed || skipTagging || !apiKey || photos.length === 0) return
    const end = Math.min(photos.length, idx + LOOKAHEAD)
    for (let i = idx; i < end; i++) queueTag(photos[i])
  }, [photos.length, idx, confirmed])

  async function loadBatch(pageToken) {
    setLoading(true)
    try {
      const { photos: batch, nextPageToken } = await fetchPhotos(accessToken, BATCH, pageToken)
      setPhotos(prev => {
        const ids = new Set(prev.map(p => p.id))
        return [...prev, ...batch.filter(p => !ids.has(p.id))]
      })
      setNextToken(nextPageToken)

      // Jump past already-reviewed photos on first load
      if (!pageToken) {
        const saved = getAllMeta()
        const first = batch.findIndex(p => !saved[p.id]?.decision)
        setIdx(first >= 0 ? first : batch.length)
      }
    } catch {
      setError('Could not load photos. Please reconnect Google Photos.')
    } finally {
      setLoading(false)
    }
  }

  function queueTag(photo) {
    if (!photo || tagging.current.has(photo.id)) return
    const existing = getAllMeta()[photo.id]
    if (existing?.score != null) return

    tagging.current.add(photo.id)
    updateMeta(photo.id, { status: 'tagging' })

    tagPhoto(photoUrl(photo.baseUrl, 800), apiKey)
      .then(result => {
        const patch = { ...result, status: 'tagged' }
        setPhotoMeta(photo.id, patch)
        updateMeta(photo.id, patch)
        setTaggedCount(c => c + 1)
      })
      .catch(() => updateMeta(photo.id, { status: 'error' }))
      .finally(() => tagging.current.delete(photo.id))
  }

  function updateMeta(id, patch) {
    setMeta(prev => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }))
  }

  const decide = useCallback(decision => {
    const photo = photos[idx]
    if (!photo) return

    setFlash(decision)
    const exitX = decision === 'keep' ? 500 : decision === 'skip' ? -500 : 0
    const exitY = decision === 'maybe' ? 500 : 0
    setCardPos({ x: exitX, y: exitY, op: 0 })

    setPhotoMeta(photo.id, { decision })
    updateMeta(photo.id, { decision })

    setTimeout(() => {
      setIdx(i => i + 1)
      setCardPos({ x: 0, y: 0, op: 1 })
      setFlash(null)
    }, 260)

    // Pre-fetch more when running low
    if (idx >= photos.length - 12 && nextToken) loadBatch(nextToken)
  }, [photos, idx, nextToken])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowRight') decide('keep')
      else if (e.key === 'ArrowLeft') decide('skip')
      else if (e.key === 'ArrowDown') decide('maybe')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [decide])

  // Touch handlers — attached to the card overlay
  function onTouchStart(e) {
    touchOrigin.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  function onTouchMove(e) {
    if (!touchOrigin.current) return
    const dx = e.touches[0].clientX - touchOrigin.current.x
    const dy = e.touches[0].clientY - touchOrigin.current.y
    setCardPos({ x: dx, y: dy, op: Math.max(0.4, 1 - Math.abs(dx) / 300) })
  }

  function onTouchEnd(e) {
    if (!touchOrigin.current) return
    const dx = e.changedTouches[0].clientX - touchOrigin.current.x
    const dy = e.changedTouches[0].clientY - touchOrigin.current.y
    touchOrigin.current = null

    if (Math.abs(dx) >= Math.abs(dy)) {
      if      (dx >  SWIPE_MIN) decide('keep')
      else if (dx < -SWIPE_MIN) decide('skip')
      else setCardPos({ x: 0, y: 0, op: 1 })
    } else {
      if (dy > SWIPE_MIN) decide('maybe')
      else setCardPos({ x: 0, y: 0, op: 1 })
    }
  }

  // ── States ──────────────────────────────────────────────────────────────────

  if (loading && photos.length === 0) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary text-sm">Loading your library…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-skip-red text-sm">{error}</p>
        <button
          onClick={() => { setError(''); loadBatch(null) }}
          className="text-accent text-sm underline underline-offset-2"
        >
          Try again
        </button>
      </div>
    )
  }

  if (idx >= photos.length) {
    const kept = Object.values(meta).filter(m => m.decision === 'keep').length
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-6 px-6 text-center">
        <span className="text-accent text-5xl leading-none">✦</span>
        <div>
          <p className="font-display text-text-primary text-2xl mb-2">All caught up</p>
          <p className="text-text-secondary text-sm">
            {kept} photo{kept !== 1 ? 's' : ''} kept · {Object.values(meta).filter(m => m.decision === 'skip').length} skipped
          </p>
        </div>
        <button
          onClick={onLibrary}
          className="h-[52px] px-8 bg-accent text-bg-base font-medium rounded-[10px]"
        >
          View your library →
        </button>
        {nextToken && (
          <button
            onClick={() => loadBatch(nextToken)}
            className="text-text-secondary text-sm underline underline-offset-2"
          >
            Load more photos
          </button>
        )}
      </div>
    )
  }

  // ── Cost confirmation overlay ────────────────────────────────────────────────

  const alreadyTagged = Object.values(meta).filter(m => m.score != null).length
  const toTag = Math.max(0, photos.length - alreadyTagged)

  if (!confirmed && !loading && photos.length > 0) {
    const firstPhoto = photos[0]
    return (
      <div className="relative w-screen h-[100dvh] overflow-hidden bg-bg-base">
        {/* Dimmed first photo as backdrop */}
        <img
          src={photoUrl(firstPhoto.baseUrl, 800)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-20"
          aria-hidden="true"
        />
        <div className="absolute inset-0" style={{ background: 'rgba(15,14,13,0.6)' }} />

        {/* Card */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
          <div className="w-full max-w-sm bg-bg-surface border border-border-dim rounded-2xl p-6 flex flex-col gap-5">

            <div>
              <p className="font-display text-text-primary text-2xl mb-2">
                Ready to tag
              </p>
              <p className="text-text-secondary text-sm leading-relaxed">
                bkeeper will use your Anthropic key to score and tag each photo
                in the background as you review.
              </p>
            </div>

            {/* Cost breakdown */}
            <div className="bg-bg-elevated rounded-xl p-4 flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Photos found</span>
                <span className="text-text-primary font-mono">{photos.length}{nextToken ? '+' : ''}</span>
              </div>
              {alreadyTagged > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Already tagged</span>
                  <span className="text-text-primary font-mono">{alreadyTagged}</span>
                </div>
              )}
              <div className="w-full h-px bg-border-dim my-1" />
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">To tag</span>
                <span className="text-text-primary font-mono">{toTag}{nextToken ? '+' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary text-sm">Estimated cost</span>
                <span className="text-accent font-mono font-medium">
                  ~${estimateCost(toTag)}{nextToken ? '+' : ''}
                </span>
              </div>
              {nextToken && (
                <p className="text-text-disabled text-[11px] leading-snug mt-1">
                  Your library is larger than the first batch — final cost may be higher.
                  Set a spend limit at console.anthropic.com to stay in control.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => setConfirmed(true)}
                className="h-[52px] w-full bg-accent text-bg-base font-medium rounded-[10px] text-base"
              >
                Tag as I review · ~${estimateCost(toTag)}{nextToken ? '+' : ''}
              </button>
              <button
                onClick={() => { setSkipTagging(true); setConfirmed(true) }}
                className="h-[44px] w-full text-text-secondary text-sm rounded-[10px]
                           border border-border-dim hover:text-text-primary transition-colors"
              >
                Browse without tagging
              </button>
            </div>

            <p className="text-text-disabled text-[11px] text-center leading-snug">
              Charges appear on your Anthropic account · ~$0.30 per 200 photos
            </p>
          </div>
        </div>
      </div>
    )
  }

  // ── Main review UI ───────────────────────────────────────────────────────────

  const photo   = photos[idx]
  const current = meta[photo.id] || {}
  const isTagging = current.status === 'tagging' || current.status == null
  const moving  = cardPos.x !== 0 || cardPos.y !== 0

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-bg-base touch-none select-none">

      {/* ── Flash overlay ── */}
      {flash && (
        <div
          className="absolute inset-0 z-40 pointer-events-none"
          style={{ background: FLASH_COLOR[flash], opacity: 0.32, transition: 'opacity 260ms ease-out' }}
        />
      )}

      {/* ── Photo card ── */}
      <div
        className="absolute inset-0 z-10"
        style={{
          transform:  `translate(${cardPos.x}px, ${cardPos.y}px)`,
          opacity:    cardPos.op,
          transition: flash ? 'transform 260ms ease-out, opacity 260ms ease-out' : 'none',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img
          src={photoUrl(photo.baseUrl, 1200)}
          alt="Photo to review"
          className="w-full h-full object-cover"
          draggable={false}
        />
        {/* Subtle amber pulse border while tagging */}
        {isTagging && (
          <div className="absolute inset-0 border-2 border-accent/30 animate-pulse pointer-events-none" />
        )}
        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(15,14,13,0.88) 0%, rgba(15,14,13,0.08) 42%, rgba(15,14,13,0.28) 100%)',
          }}
        />
      </div>

      {/* ── Top bar ── */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 safe-top">
        <span className="font-mono text-text-primary/70 text-sm">
          {idx + 1} / {photos.length}
        </span>
        <div className="flex items-center gap-3">
          <ScoreBadge score={current.score} loading={isTagging} />
          <button
            onClick={onLibrary}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center
                       text-text-secondary font-mono text-xs uppercase tracking-wider
                       hover:text-text-primary transition-colors"
            aria-label="Go to library"
          >
            lib
          </button>
        </div>
      </div>

      {/* ── Bottom UI ── */}
      <div className="absolute bottom-0 left-0 right-0 z-20 flex flex-col gap-3 px-4 safe-bottom">

        {/* Tag chips */}
        {current.tags?.length > 0 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
            {current.tags.map(t => <TagChip key={t} label={t} />)}
            {current.mood && <TagChip label={current.mood} />}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {/* Skip */}
          <button
            onClick={() => decide('skip')}
            className="flex-1 h-[60px] flex items-center justify-center rounded-[10px]
                       border border-border-dim bg-bg-surface/80"
            style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            aria-label="Skip (← key)"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M17 5L5 17M5 5l12 12" stroke="#E05252" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>

          {/* Maybe */}
          <button
            onClick={() => decide('maybe')}
            className="h-[60px] w-[56px] flex items-center justify-center rounded-[10px]
                       border border-border-dim bg-bg-surface/80"
            style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            aria-label="Maybe (↓ key)"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 3v14M3 10l7 7 7-7" stroke="#6B8CFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Keep */}
          <button
            onClick={() => decide('keep')}
            className="flex-1 h-[60px] flex items-center justify-center rounded-[10px]
                       border border-accent/25 bg-bg-surface/80"
            style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            aria-label="Keep (→ key)"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M19 5L8 16l-5-5" stroke="#F5A623" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Progress strip — tap to expand */}
        <button
          onClick={() => setDrawerOpen(v => !v)}
          className="w-full flex items-center justify-between py-1 text-text-disabled font-mono text-[11px] uppercase tracking-wider"
          aria-label="Toggle tagging progress"
        >
          <span>{taggedCount} / {photos.length} tagged</span>
          <span className="text-accent/60">~${estimateCost(photos.length)}</span>
        </button>
      </div>

      {/* ── Progress drawer ── */}
      {drawerOpen && (
        <div
          className="absolute bottom-0 left-0 right-0 z-30 bg-bg-surface border-t border-border-dim
                     px-4 pt-4 pb-6 safe-bottom flex flex-col gap-3"
        >
          <div className="w-10 h-1 bg-border-dim rounded-full mx-auto" />
          <div className="flex items-center justify-between text-xs text-text-secondary font-mono">
            <span>Tagging in progress</span>
            <span>{taggedCount} / {photos.length}</span>
          </div>
          <div className="w-full h-1 bg-bg-elevated rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500"
              style={{ width: `${photos.length > 0 ? (taggedCount / photos.length) * 100 : 0}%` }}
            />
          </div>
          <p className="text-text-disabled text-xs">
            Estimated cost so far: ~${estimateCost(taggedCount)}
          </p>
          <button
            onClick={() => setDrawerOpen(false)}
            className="text-text-secondary text-xs self-center mt-1"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}

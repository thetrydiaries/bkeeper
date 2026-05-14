import { useState, useEffect } from 'react'
import { getKeptPhotos } from '../lib/storage'
import { thumbUrl, photoUrl } from '../lib/googlePhotos'
import ScoreBadge from '../components/ScoreBadge'
import TagChip from '../components/TagChip'

const ALL_TAGS  = ['nature','sky','food','people','city','lifestyle','abstract','water','architecture']
const ALL_MOODS = ['calm','dramatic','golden-hour','bright','moody','neutral']

const MOOD_DOT = {
  calm:         '#6B8CFF',
  dramatic:     '#E05252',
  'golden-hour':'#F5A623',
  bright:       '#F0EDE8',
  moody:        '#8C8580',
  neutral:      '#4A4744',
}

export default function Library({ photos, onReview }) {
  const [kept, setKept]       = useState([])
  const [activeTag, setTag]   = useState(null)
  const [activeMood, setMood] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    const keptMeta = getKeptPhotos()
    const merged = keptMeta
      .map(m => ({ ...m, baseUrl: photos.find(p => p.id === m.id)?.baseUrl }))
      .filter(p => p.baseUrl)
    setKept(merged)
  }, [photos])

  const filtered = kept.filter(p => {
    if (activeTag  && !p.tags?.includes(activeTag))  return false
    if (activeMood && p.mood !== activeMood)           return false
    return true
  })

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (kept.length === 0) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-text-primary text-2xl">Nothing kept yet</p>
        <p className="text-text-secondary text-sm">Head back to Review to start building your library.</p>
        <button
          onClick={onReview}
          className="h-[52px] px-8 bg-accent text-bg-base font-medium rounded-[10px] mt-2"
        >
          ← Back to Review
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* ── Sticky header ── */}
      <div
        className="sticky top-0 z-10 bg-bg-base/95 px-4 pt-4 pb-3 border-b border-border-dim"
        style={{
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          paddingTop: 'max(1rem, env(safe-area-inset-top))',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-text-primary font-sans font-medium text-base">
            library{' '}
            <span className="text-text-secondary font-normal">· {kept.length} kept</span>
          </h1>
          <button
            onClick={onReview}
            className="min-h-[44px] px-2 text-accent font-mono text-xs uppercase tracking-wider"
          >
            ← review
          </button>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {ALL_TAGS.map(t => (
            <TagChip
              key={t}
              label={t}
              selected={activeTag === t}
              onClick={() => setTag(activeTag === t ? null : t)}
            />
          ))}
          <div className="w-px self-stretch bg-border-dim mx-1 flex-shrink-0" />
          {ALL_MOODS.map(m => (
            <TagChip
              key={m}
              label={m}
              selected={activeMood === m}
              onClick={() => setMood(activeMood === m ? null : m)}
            />
          ))}
        </div>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-text-disabled text-sm">No photos match this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5 p-0.5">
          {filtered.map(photo => (
            <button
              key={photo.id}
              onClick={() => setPreview(photo)}
              className="relative aspect-square overflow-hidden bg-bg-surface"
              aria-label={`Photo — score ${photo.score}`}
            >
              <img
                src={thumbUrl(photo.baseUrl, 400)}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {/* Mood dot */}
              <div
                className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full ring-1 ring-bg-base/50"
                style={{ background: MOOD_DOT[photo.mood] || '#4A4744' }}
              />
              {/* Score */}
              {photo.score != null && (
                <div className="absolute bottom-1 right-1 scale-90 origin-bottom-right">
                  <ScoreBadge score={photo.score} />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* ── Full-screen preview ── */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-bg-base flex flex-col"
          onClick={() => setPreview(null)}
        >
          {/* Close */}
          <button
            className="absolute z-10 w-11 h-11 flex items-center justify-center
                       rounded-full bg-bg-surface/80 right-4"
            style={{ top: 'max(1rem, env(safe-area-inset-top))', backdropFilter: 'blur(6px)' }}
            onClick={() => setPreview(null)}
            aria-label="Close preview"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M13 1L1 13M1 1l12 12" stroke="#F0EDE8" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          {/* Photo */}
          <div className="relative flex-1 overflow-hidden">
            <img
              src={photoUrl(preview.baseUrl, 1200)}
              alt="Full preview"
              className="w-full h-full object-contain"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to top, rgba(15,14,13,0.92) 0%, transparent 55%)' }}
            />
          </div>

          {/* Info */}
          <div
            className="absolute bottom-0 left-0 right-0 px-5 pb-8 flex flex-col gap-3 pointer-events-none"
            style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              {preview.score != null && <ScoreBadge score={preview.score} />}
              {preview.mood && (
                <span
                  className="text-[11px] font-mono uppercase tracking-widest"
                  style={{ color: MOOD_DOT[preview.mood] || '#8C8580' }}
                >
                  {preview.mood}
                </span>
              )}
            </div>
            {preview.tags?.length > 0 && (
              <div className="flex gap-2 flex-wrap pointer-events-auto">
                {preview.tags.map(t => <TagChip key={t} label={t} selected />)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

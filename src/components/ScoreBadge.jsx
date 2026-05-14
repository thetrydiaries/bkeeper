export default function ScoreBadge({ score, loading = false }) {
  return (
    <div
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-accent font-mono text-sm font-medium"
      style={{
        background: 'rgba(26, 25, 23, 0.75)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
    >
      {loading ? (
        <span className="text-text-secondary tracking-widest text-xs">···</span>
      ) : (
        <>
          <span>{typeof score === 'number' ? score.toFixed(1) : '–'}</span>
          <span className="text-xs leading-none">✦</span>
        </>
      )}
    </div>
  )
}

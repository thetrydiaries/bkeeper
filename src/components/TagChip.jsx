export default function TagChip({ label, selected = false, onClick }) {
  const base =
    'inline-flex items-center justify-center px-3 rounded-full text-[11px] ' +
    'tracking-widest font-mono uppercase whitespace-nowrap border border-border-dim ' +
    'transition-colors duration-150 min-h-[44px]'

  const variant = selected
    ? 'bg-[rgba(245,166,35,0.19)] text-accent border-accent/30'
    : 'bg-bg-elevated text-text-secondary'

  return onClick ? (
    <button className={`${base} ${variant}`} onClick={onClick}>
      {label}
    </button>
  ) : (
    <span className={`${base} ${variant}`}>{label}</span>
  )
}

export default function HexLogo({ size = 48, color = '#F5A623', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <polygon
        points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
        stroke={color}
        strokeWidth="2"
      />
      <g transform="translate(24,24)">
        <circle r="3.5" stroke={color} strokeWidth="1.5" />
        {/* Six aperture lines radiating from centre circle */}
        <line x1="0"    y1="-9"    x2="0"    y2="-4.5"  stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="0"    y1="4.5"   x2="0"    y2="9"     stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="-7.8" y1="-4.5"  x2="-3.9" y2="-2.25" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="3.9"  y1="2.25"  x2="7.8"  y2="4.5"   stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="7.8"  y1="-4.5"  x2="3.9"  y2="-2.25" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="-3.9" y1="2.25"  x2="-7.8" y2="4.5"   stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

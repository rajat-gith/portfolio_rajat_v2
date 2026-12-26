// A place on the page for the 3D builder to stand. The companion canvas finds
// these by [data-stage] and puts his feet on the turntable (7.5% up from the
// bottom, 80% of the stage tall). Until 3D is ready, or when it is off, the
// stage shows a drafted schematic of him instead.

// Both drawings share a 200×250 box with the feet at y = 231.
function Turntable() {
  return (
    <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 w-full h-full text-ink overflow-visible">
      <g fill="none" stroke="currentColor">
        <ellipse cx="100" cy="231" rx="74" ry="11.5" strokeOpacity="0.35" />
        <ellipse
          cx="100"
          cy="231"
          rx="58"
          ry="8.5"
          strokeOpacity="0.5"
          strokeDasharray="2 5"
          className="turntable-spin"
        />
        <ellipse cx="100" cy="231" rx="40" ry="6" strokeOpacity="0.2" />
        <line x1="18" y1="231" x2="182" y2="231" strokeOpacity="0.18" strokeDasharray="6 3 1 3" />
      </g>
    </svg>
  )
}

function Schematic() {
  return (
    <svg
      viewBox="0 0 200 250"
      preserveAspectRatio="xMidYMax meet"
      className="stage-schematic absolute inset-0 w-full h-full text-ink"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
        {/* centre line */}
        <line x1="100" y1="22" x2="100" y2="240" strokeOpacity="0.25" strokeDasharray="8 3 2 3" strokeWidth="0.8" />
        {/* head */}
        <circle cx="100" cy="68" r="29" strokeOpacity="0.8" />
        <path d="M72 62 C 76 38, 124 36, 129 60 C 118 50, 98 48, 84 54 Z" strokeOpacity="0.7" />
        <circle cx="90" cy="70" r="2" fill="currentColor" stroke="none" opacity="0.7" />
        <circle cx="110" cy="70" r="2" fill="currentColor" stroke="none" opacity="0.7" />
        <path d="M95 80 Q100 84 105 80" strokeOpacity="0.6" />
        {/* torso + pelvis */}
        <rect x="78" y="94" width="44" height="58" rx="18" strokeOpacity="0.8" />
        <ellipse cx="100" cy="148" rx="21" ry="13" strokeOpacity="0.6" />
        {/* arms */}
        <g strokeOpacity="0.8">
          <rect x="66" y="99" width="14" height="34" rx="7" transform="rotate(8 73 102)" />
          <rect x="68" y="131" width="13" height="30" rx="6.5" transform="rotate(5 74 133)" />
          <circle cx="76" cy="167" r="8" />
          <rect x="120" y="99" width="14" height="34" rx="7" transform="rotate(-8 127 102)" />
          <rect x="119" y="131" width="13" height="30" rx="6.5" transform="rotate(-5 126 133)" />
          <circle cx="124" cy="167" r="8" />
        </g>
        {/* bracelet: right wrist (viewer's left) */}
        <ellipse cx="75.5" cy="158" rx="8.5" ry="2.6" className="text-turquoise" stroke="currentColor" strokeWidth="1.4" />
        {/* legs */}
        <g strokeOpacity="0.8">
          <rect x="82" y="150" width="17" height="42" rx="8.5" />
          <rect x="101" y="150" width="17" height="42" rx="8.5" />
          <rect x="83" y="190" width="15.5" height="38" rx="7.8" />
          <rect x="101.5" y="190" width="15.5" height="38" rx="7.8" />
          <rect x="81" y="224" width="18" height="8" rx="3" />
          <rect x="101" y="224" width="18" height="8" rx="3" />
        </g>
        {/* dimension: overall height */}
        <g strokeOpacity="0.45" strokeWidth="0.8">
          <line x1="156" y1="31" x2="156" y2="231" />
          <line x1="150" y1="31" x2="162" y2="31" />
          <line x1="150" y1="231" x2="162" y2="231" />
          <path d="M153 39 L156 31 L159 39" />
          <path d="M153 223 L156 231 L159 223" />
        </g>
      </g>
      <text x="161" y="136" className="font-mono" fontSize="7" fill="currentColor" opacity="0.6" transform="rotate(90 161 136)" textAnchor="middle">
        H 2.05 · MK-V (WIP)
      </text>
    </svg>
  )
}

export function Stage({ name, className = '', children }) {
  return (
    <div data-stage={name} aria-hidden="true" className={`relative select-none cursor-pointer ${className}`}>
      <Turntable />
      <Schematic />
      {children}
    </div>
  )
}

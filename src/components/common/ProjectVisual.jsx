import { useId } from 'react'

/**
 * Branded, project-specific illustrative artwork.
 * It is deliberately abstract and always labelled "Illustrative preview" in the
 * UI, because no real screenshots were supplied with the project references.
 */
export default function ProjectVisual({ accent = 'grid', seed = 0, title = '' }) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '')
  const tone = {
    grid: '#a6e7ff',
    arch: '#b9d4e6',
    contract: '#9fb6c9',
    precision: '#8fdcf5',
    sculpture: '#e2eef7',
    nodes: '#a6e7ff',
  }[accent] || '#a6e7ff'

  return (
    <div className="visual-frame">
      <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${title || 'Project'} — illustrative geometric preview`}>
        <defs>
          <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0c141d" />
            <stop offset="55%" stopColor="#101b26" />
            <stop offset="100%" stopColor="#070b10" />
          </linearGradient>
          <radialGradient id={`glow${uid}`} cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor={tone} stopOpacity="0.22" />
            <stop offset="60%" stopColor={tone} stopOpacity="0.05" />
            <stop offset="100%" stopColor={tone} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`metal${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6eff7" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#93a6b8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#33485c" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`edge${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={tone} stopOpacity="0.85" />
            <stop offset="100%" stopColor={tone} stopOpacity="0.05" />
          </linearGradient>
          <pattern id={`grid${uid}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0v48" fill="none" stroke="#999999" strokeOpacity="0.055" strokeWidth="1" />
          </pattern>
          <filter id={`soft${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        <rect width="1200" height="700" fill={`url(#bg${uid})`} />
        <rect width="1200" height="700" fill={`url(#grid${uid})`} />
        <rect width="1200" height="700" fill={`url(#glow${uid})`} />

        {accent === 'grid' && <DefiArt uid={uid} tone={tone} seed={seed} />}
        {accent === 'arch' && <ArchArt uid={uid} tone={tone} seed={seed} />}
        {accent === 'contract' && <ContractArt uid={uid} tone={tone} seed={seed} />}
        {accent === 'precision' && <PrecisionArt uid={uid} tone={tone} seed={seed} />}
        {accent === 'sculpture' && <SculptureArt uid={uid} tone={tone} seed={seed} />}
        {accent === 'nodes' && <NodesArt uid={uid} tone={tone} seed={seed} />}

        {/* Technical furniture */}
        <g stroke="#999999" strokeOpacity="0.2">
          <path d="M40 40V110M40 40H110" fill="none" />
          <path d="M1160 660V590M1160 660H1090" fill="none" />
        </g>
        <g fill="#999999" fillOpacity="0.45" fontFamily="'JetBrains Mono', monospace" fontSize="11" letterSpacing="2.4">
          <text x="40" y="88">IBSAM® / REFERENCE</text>
          <text x="1160" y="640" textAnchor="end">ILLUSTRATIVE</text>
        </g>
      </svg>
      <span className="visual-tag">Illustrative preview</span>
    </div>
  )
}

function DefiArt({ uid, tone }) {
  return (
    <g>
      <ellipse cx="600" cy="520" rx="300" ry="60" fill={tone} opacity="0.06" filter={`url(#soft${uid})`} />
      {[0, 1, 2, 3].map((index) => {
        const width = 470 - index * 72
        const y = 300 + index * 58
        return (
          <g key={index}>
            <rect
              x={600 - width / 2}
              y={y}
              width={width}
              height="34"
              rx="2"
              fill={`url(#metal${uid})`}
              opacity={0.85 - index * 0.13}
            />
            <rect
              x={600 - width / 2}
              y={y}
              width={width}
              height="34"
              rx="2"
              fill="none"
              stroke={tone}
              strokeOpacity={0.32 - index * 0.05}
            />
          </g>
        )
      })}
      <path
        d="M300 420C420 250 780 250 900 420"
        fill="none"
        stroke={tone}
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeDasharray="5 7"
      />
      <circle cx="300" cy="420" r="5" fill={tone} />
      <circle cx="900" cy="420" r="5" fill={tone} />
      <circle cx="600" cy="300" r="8" fill="none" stroke={tone} strokeWidth="1.4" />
      <circle cx="600" cy="300" r="2.4" fill={tone} />
      <g fill="#e8f3fa" fontFamily="'JetBrains Mono', monospace" fontSize="10" letterSpacing="1.6" opacity="0.5">
        <text x="300" y="448">LIQUIDITY</text>
        <text x="856" y="448">RESERVE</text>
        <text x="566" y="276">POOL</text>
      </g>
    </g>
  )
}

function ArchArt({ uid, tone }) {
  const columns = [0, 1, 2, 3]
  return (
    <g>
      <path d="M150 560L600 360L1050 560L600 760Z" fill={tone} opacity="0.05" />
      <path d="M150 560L600 360L1050 560L600 760Z" fill="none" stroke={tone} strokeOpacity="0.18" />
      {columns.map((index) => {
        const x = 300 + index * 160
        const height = 210 + index * 34
        return (
          <g key={index}>
            <path d={`M${x} 560V${560 - height}l32 -18V${560 - height - 18}Z`} fill="#1b2a39" stroke="#999999" strokeOpacity="0.2" />
            <path d={`M${x} ${560 - height}l32 -18`} stroke={tone} strokeOpacity="0.5" />
            <rect x={x - 2} y={540} width="44" height="20" fill={`url(#metal${uid})`} opacity="0.5" />
          </g>
        )
      })}
      <path d="M150 600H1050" stroke="#999999" strokeOpacity="0.18" />
      <rect x="352" y="250" width="496" height="128" fill="none" stroke="#999999" strokeOpacity="0.18" />
      <rect x="352" y="250" width="496" height="128" fill={tone} opacity="0.04" />
      <g stroke={tone} strokeOpacity="0.35" strokeDasharray="3 6">
        <path d="M352 314H848" />
        <path d="M600 250V378" />
      </g>
      <circle cx="600" cy="314" r="26" fill="none" stroke={tone} strokeOpacity="0.6" />
      <circle cx="600" cy="314" r="3" fill={tone} />
    </g>
  )
}

function ContractArt({ uid, tone }) {
  return (
    <g>
      <rect x="330" y="150" width="540" height="400" fill="#0a0a0a" stroke="#999999" strokeOpacity="0.2" />
      <rect x="330" y="150" width="540" height="400" fill={`url(#grid${uid})`} opacity="0.6" />
      {Array.from({ length: 11 }).map((_, index) => {
        const width = [180, 300, 240, 360, 150, 280, 320, 200, 260, 340, 170][index]
        const indent = index === 2 || index === 3 || index === 7 ? 40 : index === 4 ? 72 : 24
        return (
          <g key={index}>
            <rect
              x={352 + indent}
              y={182 + index * 31}
              width={width}
              height="7"
              rx="1"
              fill={index % 4 === 0 ? tone : '#999999'}
              opacity={index % 4 === 0 ? 0.55 : 0.24}
            />
            <circle cx={366} cy={185 + index * 31} r="1.6" fill={tone} opacity="0.6" />
          </g>
        )
      })}
      <g stroke={tone} strokeOpacity="0.6" strokeWidth="1.6" fill="none">
        <path d="M292 160h-24v160" />
        <path d="M908 540h24V380" />
      </g>
      <rect x="600" y="486" width="180" height="34" fill="#0e1822" stroke={tone} strokeOpacity="0.35" />
      <text x="690" y="508" textAnchor="middle" fill={tone} fontFamily="'JetBrains Mono', monospace" fontSize="11" letterSpacing="2">
        VERIFIED LOGIC
      </text>
    </g>
  )
}

function PrecisionArt({ uid, tone }) {
  return (
    <g>
      <circle cx="600" cy="360" r="210" fill="none" stroke="#999999" strokeOpacity="0.14" />
      <circle cx="600" cy="360" r="152" fill="none" stroke="#999999" strokeOpacity="0.2" strokeDasharray="2 8" />
      <circle cx="600" cy="360" r="96" fill="none" stroke={tone} strokeOpacity="0.4" />
      <circle cx="600" cy="360" r="96" fill={tone} opacity="0.05" />
      {Array.from({ length: 36 }).map((_, index) => {
        const angle = (index / 36) * Math.PI * 2
        const outer = index % 3 === 0 ? 224 : 214
        return (
          <line
            key={index}
            x1={600 + Math.cos(angle) * 205}
            y1={360 + Math.sin(angle) * 205}
            x2={600 + Math.cos(angle) * outer}
            y2={360 + Math.sin(angle) * outer}
            stroke={tone}
            strokeOpacity="0.35"
          />
        )
      })}
      <path d="M600 300v60l42 26" stroke="#e8f3fa" strokeOpacity="0.8" strokeWidth="2.4" fill="none" />
      <circle cx="600" cy="360" r="5" fill={tone} />
      <rect x="472" y="556" width="256" height="46" fill="#0a0a0a" stroke="#999999" strokeOpacity="0.2" />
      <text x="600" y="584" textAnchor="middle" fill="#dceaf4" fontFamily="'JetBrains Mono', monospace" fontSize="12" letterSpacing="2.6">
        0x•••• •••• •••• 24F4
      </text>
      <path d="M600 130v34M600 556v-34" stroke="#999999" strokeOpacity="0.18" />
      <ellipse cx="600" cy="620" rx="220" ry="26" fill={tone} opacity="0.05" filter={`url(#soft${uid})`} />
    </g>
  )
}

function SculptureArt({ uid, tone }) {
  return (
    <g>
      <ellipse cx="600" cy="590" rx="260" ry="46" fill={tone} opacity="0.08" filter={`url(#soft${uid})`} />
      <path d="M430 590h340l-26 40H456Z" fill="#16222f" stroke="#999999" strokeOpacity="0.22" />
      <path d="M470 560h260v30H470Z" fill="#0d1721" stroke="#999999" strokeOpacity="0.16" />
      <g transform="translate(600 360)">
        <path d="M0 -150L120 -60L72 96L-72 96L-120 -60Z" fill={`url(#metal${uid})`} opacity="0.85" />
        <path d="M0 -150L120 -60L0 10L-120 -60Z" fill="#e9f4fb" opacity="0.28" />
        <path d="M0 10L120 -60L72 96L-72 96L-120 -60Z" fill={tone} opacity="0.08" />
        <path d="M0 -150L120 -60L72 96L-72 96L-120 -60Z" fill="none" stroke={tone} strokeOpacity="0.5" />
        <path d="M0 -150V10M0 10L72 96M0 10L-72 96M120 -60L0 10M-120 -60L0 10" stroke="#e9f4fb" strokeOpacity="0.35" fill="none" />
        <circle cx="0" cy="-70" r="4" fill={tone} />
      </g>
      <ellipse cx="600" cy="205" rx="150" ry="20" fill="none" stroke={tone} strokeOpacity="0.28" strokeDasharray="4 8" />
      <ellipse cx="600" cy="190" rx="236" ry="26" fill="none" stroke="#999999" strokeOpacity="0.14" />
      <circle cx="368" cy="470" r="18" fill="none" stroke="#999999" strokeOpacity="0.3" />
      <circle cx="836" cy="300" r="10" fill="none" stroke={tone} strokeOpacity="0.4" />
    </g>
  )
}

function NodesArt({ uid, tone }) {
  const nodes = [
    [600, 360, 14],
    [420, 250, 9],
    [800, 260, 11],
    [360, 470, 8],
    [820, 480, 10],
    [600, 180, 7],
    [520, 530, 6],
  ]
  const links = [
    [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 6], [0, 6], [1, 3],
  ]
  return (
    <g>
      <ellipse cx="600" cy="380" rx="300" ry="200" fill={tone} opacity="0.05" filter={`url(#soft${uid})`} />
      {links.map(([a, b], index) => (
        <line
          key={index}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke={tone}
          strokeOpacity="0.28"
          strokeDasharray={index % 3 === 0 ? '4 6' : undefined}
        />
      ))}
      {nodes.map(([x, y, r], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r={r + 10} fill="none" stroke={tone} strokeOpacity="0.18" />
          <circle cx={x} cy={y} r={r} fill="#0d1721" stroke={tone} strokeOpacity="0.6" />
          <circle cx={x} cy={y} r={r * 0.34} fill={tone} opacity="0.85" />
        </g>
      ))}
      <g fill="#999999" fillOpacity="0.5" fontFamily="'JetBrains Mono', monospace" fontSize="10" letterSpacing="1.4">
        <text x="620" y="156">BLOCK 18,442,301</text>
        <text x="846" y="484">TX 0x8f…3a</text>
        <text x="300" y="500">node.validator</text>
      </g>
    </g>
  )
}

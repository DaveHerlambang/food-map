// A made-up city map behind the sign-in card (Vice only): periwinkle blocks,
// a teal bay, pink highways and a few blips. Colors come from the --vm-* tokens
// in globals.css, so it follows the day/night switch like the real map does.

const XS = [-20, 44, 112, 166, 250, 306, 384, 450]
const YS = [-20, 64, 134, 218, 286, 372, 446, 540, 612, 700, 786, 880]
const GAP = 9

/** Which blocks are parks; the rest alternate between two block tones. */
const PARKS = new Set(["1,2", "4,4", "2,6", "5,1", "0,8"])

const BLIPS: [number, number, boolean][] = [
  [86, 176, true],
  [332, 118, false],
  [58, 420, false],
  [352, 462, true],
  [196, 640, false],
  [310, 742, true],
  [92, 770, false],
]

const fill = (token: string) => ({ fill: `var(--vm-${token})` })
const stroke = (token: string, width: number) => ({ stroke: `var(--vm-${token})`, strokeWidth: width })

export function ViceBackdrop() {
  const blocks = []
  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < YS.length - 1; j++) {
      const x = XS[i] + GAP / 2
      const y = YS[j] + GAP / 2
      const w = XS[i + 1] - XS[i] - GAP
      const h = YS[j + 1] - YS[j] - GAP
      const tone = PARKS.has(`${i},${j}`) ? "park" : (i * 7 + j * 3) % 4 === 0 ? "block-2" : "block"
      blocks.push(<rect key={`${i},${j}`} x={x} y={y} width={w} height={h} rx={7} style={fill(tone)} />)
    }
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 hidden size-full vice:block"
    >
      <rect width="400" height="800" style={fill("land")} />
      {blocks}

      {/* the bay */}
      <path
        d="M-20 520 C 70 468, 140 560, 238 596 S 372 690, 430 676 L 430 820 L -20 820 Z"
        style={{ ...fill("water"), ...stroke("shore", 4) }}
      />

      {/* highways: a light casing, then the pink road */}
      <g fill="none" strokeLinecap="round">
        <path d="M-20 168 L 430 338" style={stroke("casing", 17)} />
        <path d="M-20 168 L 430 338" style={stroke("highway", 9)} />
        <path d="M148 -20 C 160 190, 240 380, 292 600 S 330 760, 340 830" style={stroke("casing", 15)} />
        <path d="M148 -20 C 160 190, 240 380, 292 600 S 330 760, 340 830" style={stroke("highway", 7)} />
        <path d="M-20 392 L 430 392" style={stroke("arterial", 5)} />
        <path d="M60 -20 L 76 860" style={stroke("arterial", 4)} />
      </g>

      {/* a dashed route, like a mission line */}
      <path
        d="M86 176 L 148 232 L 232 322 L 332 118"
        fill="none"
        strokeDasharray="3 7"
        strokeLinecap="round"
        style={stroke("route", 3)}
      />

      {BLIPS.map(([x, y, open]) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y})`}>
          <circle r="11" style={fill("blip-ring")} />
          <circle r="8" style={fill("blip")} />
          <circle r="3" style={fill(open ? "route" : "highway")} />
        </g>
      ))}

      {/* edges fall away so the card is the brightest thing on screen */}
      <defs>
        <radialGradient id="vm-vignette" cx="50%" cy="45%" r="75%">
          <stop offset="55%" style={{ stopColor: "var(--asphalt)" }} stopOpacity="0" />
          <stop offset="100%" style={{ stopColor: "var(--asphalt)" }} stopOpacity="0.5" />
        </radialGradient>
      </defs>
      <rect width="400" height="800" fill="url(#vm-vignette)" />
    </svg>
  )
}

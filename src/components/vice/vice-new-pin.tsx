import { PIN } from "./glyphs"

/**
 * Vice: the pin of a place being added by hand, drawn like the selected blip
 * with a plus. The pin's tip (66 px down) sits on the middle of its container,
 * with a dot to aim by; the name goes under it.
 */
export function ViceNewPin({ name }: { name: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden w-[84px] -translate-x-1/2 -translate-y-[66px] font-display leading-none vice:block"
    >
      <svg width="84" height="80" viewBox="0 0 84 80" className="block overflow-visible">
        <path d={PIN} transform="translate(0 2.5)" fill="#000" fillOpacity="0.32" />
        <circle cx="42" cy="38" r="29" fill="none" className="stroke-primary" strokeWidth="4" strokeDasharray="150 32" strokeLinecap="round" transform="rotate(-60 42 38)" />
        <path d={PIN} className="fill-paper stroke-primary" strokeWidth="2.5" />
        <path d="M42 25.5v18M33 34.5h18" className="stroke-lime" strokeWidth="4" strokeLinecap="round" />
        <circle cx="42" cy="66" r="4.5" className="fill-lime stroke-asphalt" strokeWidth="2.5" />
      </svg>
      <span className="absolute left-1/2 top-[76px] max-w-60 -translate-x-1/2 truncate px-1 text-[17px] font-extrabold uppercase tracking-[0.02em] text-ink [-webkit-text-stroke:4px_var(--asphalt)] [paint-order:stroke_fill]">
        {name || "Name it below"}
      </span>
    </div>
  )
}

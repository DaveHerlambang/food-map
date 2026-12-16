"use client"

import { AdvancedMarker } from "@vis.gl/react-google-maps"
import { AnchorGlyph } from "@/components/origin/anchor-icon"
import { useHeading } from "@/hooks/use-heading"
import type { AnchorIcon } from "@/lib/anchor-icons"
import type { LatLng } from "@/lib/geo"

/**
 * Where distances are measured from, on the Vice map: your live GPS as a
 * white dot in a teal pulse, or a white arrow once the compass says which way
 * you face; a saved place as a teal "safehouse" blip with its own icon and its
 * name under it.
 */
export function ViceOrigin({
  position,
  kind,
  label,
  icon,
}: {
  position: LatLng
  kind: "here" | "anchor"
  label: string
  icon?: AnchorIcon
}) {
  if (kind === "here") return <Here position={position} />
  return (
    <AdvancedMarker position={position} title={`Distances from ${label}`} anchorPoint={["50%", "52px"]} zIndex={500}>
      <span className="flex flex-col items-center font-display leading-none">
        <span className="relative block h-[52px] w-[44px]">
          <svg aria-hidden width="44" height="52" viewBox="20 13 44 52" className="absolute inset-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
            <path d="M42 15c-11.6 0-20 8.4-20 19.4 0 13.6 20 31.6 20 31.6s20-18 20-31.6C62 23.4 53.6 15 42 15z" className="fill-paper" />
          </svg>
          <AnchorGlyph icon={icon ?? "pin"} className="absolute left-1/2 top-[8px] size-[26px] -translate-x-1/2 text-lime" />
        </span>
        <span className="mt-1 max-w-36 truncate text-[16px] font-extrabold uppercase tracking-[0.03em] text-ink [-webkit-text-stroke:4px_var(--asphalt)] [paint-order:stroke_fill]">
          {label}
        </span>
      </span>
    </AdvancedMarker>
  )
}

/** Your live location. The compass lives here, so a turn redraws only this. */
function Here({ position }: { position: LatLng }) {
  const heading = useHeading(true)
  return (
    <AdvancedMarker position={position} title="You are here" anchorPoint={["50%", "50%"]} zIndex={500}>
      <span className="relative flex size-9 items-center justify-center">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-lime/50 motion-reduce:animate-none" />
        <span className="absolute inset-0 rounded-full bg-lime/25" />
        {heading === null ? (
          <span className="relative size-4 rounded-full border-[3px] border-asphalt bg-ink" />
        ) : (
          <svg
            aria-hidden
            width="26"
            height="26"
            viewBox="0 0 24 24"
            className="relative drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `rotate(${heading}deg)` }}
          >
            <path d="M12 2.5 19.5 20.5 12 16.3 4.5 20.5Z" className="fill-ink stroke-asphalt" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </AdvancedMarker>
  )
}

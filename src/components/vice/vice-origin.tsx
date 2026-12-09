"use client"

import { AdvancedMarker } from "@vis.gl/react-google-maps"
import { AnchorGlyph } from "@/components/origin/anchor-icon"
import type { AnchorIcon } from "@/lib/anchor-icons"
import type { LatLng } from "@/lib/geo"

/**
 * Where distances are measured from, on the Vice map: your live GPS as a
 * white dot in a teal pulse; a saved place as a teal "safehouse" blip with its
 * own icon and its name under it.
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
  if (kind === "here") {
    return (
      <AdvancedMarker position={position} title="You are here" anchorPoint={["50%", "50%"]} zIndex={500}>
        <span className="relative flex size-9 items-center justify-center">
          <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#3FD0B4]/50 motion-reduce:animate-none" />
          <span className="absolute inset-0 rounded-full bg-[#3FD0B4]/25" />
          <span className="relative size-4 rounded-full border-[3px] border-[#1C2036] bg-white" />
        </span>
      </AdvancedMarker>
    )
  }
  return (
    <AdvancedMarker position={position} title={`Distances from ${label}`} anchorPoint={["50%", "52px"]} zIndex={500}>
      <span className="flex flex-col items-center font-display leading-none">
        <span className="relative block h-[52px] w-[44px]">
          <svg aria-hidden width="44" height="52" viewBox="20 13 44 52" className="absolute inset-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
            <path d="M42 15c-11.6 0-20 8.4-20 19.4 0 13.6 20 31.6 20 31.6s20-18 20-31.6C62 23.4 53.6 15 42 15z" fill="#262B45" />
          </svg>
          <AnchorGlyph icon={icon ?? "pin"} className="absolute left-1/2 top-[8px] size-[26px] -translate-x-1/2 text-[#3FD0B4]" />
        </span>
        <span className="mt-1 max-w-36 truncate text-[16px] font-extrabold uppercase tracking-[0.03em] text-white [-webkit-text-stroke:4px_#1C2036] [paint-order:stroke_fill]">
          {label}
        </span>
      </span>
    </AdvancedMarker>
  )
}

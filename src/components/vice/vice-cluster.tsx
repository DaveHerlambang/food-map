"use client"

import { AdvancedMarker, AdvancedMarkerAnchorPoint } from "@vis.gl/react-google-maps"
import { cn } from "cn"
import type { LatLng } from "@/lib/geo"

/** The drawn size of a Vice pile, for clustering (see PILE_SIZE). */
export const VICE_PILE = { w: 66, h: 80 }

/**
 * A pile of places on the Vice map: a round blip with the count and a tag
 * saying how many are open (muted when none is). Tap it to zoom in.
 */
export function ViceCluster({
  position,
  total,
  open,
  onClick,
}: {
  position: LatLng
  total: number
  open: number
  onClick: () => void
}) {
  const muted = open === 0
  return (
    <AdvancedMarker
      position={position}
      title={`${total} places, ${open} open. Tap to zoom in.`}
      anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
      zIndex={muted ? 2 : 20}
      onClick={onClick}
    >
      <span className="flex flex-col items-center gap-1.5 p-1.5 font-display leading-none">
        <span
          className={cn(
            "flex size-[52px] items-center justify-center rounded-full text-[27px] font-extrabold shadow-[0_3px_8px_rgba(0,0,0,0.4)]",
            muted
              ? "bg-[#4A5070] text-[#D6DAEC] ring-4 ring-[#B7BDD8]"
              : "bg-[#262B45] text-white ring-4 ring-white",
          )}
        >
          {total}
        </span>
        <span
          className={cn(
            "px-1.5 py-[3px] text-[13px] font-extrabold tracking-[0.06em] text-[#1E2238]",
            muted ? "bg-[#D6DAEC]" : "bg-[#EEA3C3]",
          )}
        >
          {muted ? "CLOSED" : `${open} OPEN`}
        </span>
      </span>
    </AdvancedMarker>
  )
}

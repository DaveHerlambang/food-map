"use client"

import { Map } from "@vis.gl/react-google-maps"
import { SURABAYA, type LatLng } from "@/lib/geo"
import type { MapTheme } from "@/hooks/use-map-theme"

export type Camera = { center: LatLng; zoom: number }
export const DEFAULT_CAMERA: Camera = { center: SURABAYA, zoom: 13 }

/**
 * The one Map instance. Must be rendered inside <APIProvider>.
 *
 * The Map ID carries two cloud styles: a Light one and a Dark one (Struk v2
 * palette). The Vice theme has a Map ID of its own, with Vice Day and Vice
 * Night as its light and dark styles (falling back to the receipt's Map ID
 * until NEXT_PUBLIC_GOOGLE_MAP_ID_VICE is set). Google only reads `mapId` and
 * `colorScheme` when the map is created, so a theme switch re-creates the map
 * (key) — at `camera`, which the caller captures from the old map right
 * before switching.
 */
export function MapCanvas({
  theme,
  vice = false,
  camera,
  children,
  onMapClick,
}: {
  theme: MapTheme
  /** the Vice theme's own map styles */
  vice?: boolean
  camera: Camera
  children?: React.ReactNode
  onMapClick?: () => void
}) {
  return (
    <Map
      key={`${vice ? "vice" : "receipt"}-${theme}`}
      mapId={
        vice
          ? (process.env.NEXT_PUBLIC_GOOGLE_MAP_ID_VICE ?? process.env.NEXT_PUBLIC_GOOGLE_MAP_ID)
          : process.env.NEXT_PUBLIC_GOOGLE_MAP_ID
      }
      defaultCenter={camera.center}
      defaultZoom={camera.zoom}
      colorScheme={theme === "light" ? "LIGHT" : "DARK"}
      gestureHandling="greedy"
      disableDefaultUI
      clickableIcons={false}
      onClick={() => onMapClick?.()}
      className="h-full w-full"
    >
      {children}
    </Map>
  )
}

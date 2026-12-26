"use client"

import {
  AdvancedMarker,
  CollisionBehavior,
} from "@vis.gl/react-google-maps"
import { cn } from "cn"
import { activityGlyph, blipGlyph, isSweetOrDrink } from "@/lib/places/blip-glyph"
import { pinHeader } from "@/lib/places/format"
import type { Pin } from "@/lib/places/pins"
import { GLYPHS, HEART, PIN } from "./glyphs"

/** Blip size: the pin and its ring, plus room for the label under it. */
export const BLIP = { w: 84, h: 96, tip: 66 }
/** Every blip but the selected one is drawn at this scale, so close places don't pile into a mess. */
export const SMALL = 0.7
/** The small blip's footprint, for clustering on phones. */
export const BLIP_SMALL = { w: Math.round(BLIP.w * SMALL), h: Math.round(70 * SMALL) + 16, tip: Math.round(BLIP.tip * SMALL) }

/**
 * A place on the Vice map, as a game blip: a navy pin with the place's symbol
 * (pink for food, lilac for drinks and desserts, yellow for activities), a ring for its clock and a
 * badge for visited or wishlist, and a stroked label under it.
 *
 *   ring: full white = open a while · short orange arc = closing soon ·
 *         none = closed (the pin fades) · dashed = hours unknown
 *   badge: teal check = visited · pink heart = wishlist
 *
 * The pin's tip sits on the place. Collision rules match PlaceMarker's.
 * Drawn at 70% (SMALL), the selected place at full size, like the receipt
 * theme's small pins on phones.
 */
export function ViceBlip({
  pin,
  selected,
  compact = false,
  label,
  onSelect,
}: {
  pin: Pin
  selected: boolean
  /** phones: piles handle overlaps, so every blip on its own always shows */
  compact?: boolean
  /** overrides the label (the selected place shows its distance) */
  label?: string
  onSelect: (id: string) => void
}) {
  const { place, state, tinted } = pin
  const activity = place.kind === "activity"
  const tagNames = place.tags.map((t) => t.name)
  const glyph = activity ? activityGlyph(tagNames, place.category) : blipGlyph(tagNames, tinted)
  const dim = state.status === "closed" || state.status === "unknown"
  const [left, right] = pinHeader(state)
  const text = label ?? (right ? `${left} ${right}` : left)
  const visited = place.status === "visited"
  // closing soon: the arc is the share of the last hour that is left
  const arc =
    state.status === "closing" ? Math.max(0.12, Math.min(1, state.minutesLeft / 60)) : 1
  const circumference = 2 * Math.PI * 29
  const s = selected ? 1 : SMALL
  const width = Math.round(BLIP.w * s)
  const labelTop = Math.round(70 * s)

  return (
    <AdvancedMarker
      position={{ lat: place.lat, lng: place.lng }}
      title={`${place.name} · ${visited ? "visited" : "wishlist"}`}
      anchorPoint={["50%", `${Math.round(BLIP.tip * s)}px`]}
      zIndex={selected ? 1000 : state.status === "open" ? 10 : state.status === "closing" ? 8 : 1}
      collisionBehavior={
        selected
          ? CollisionBehavior.REQUIRED_AND_HIDES_OPTIONAL
          : compact
            ? CollisionBehavior.REQUIRED
            : dim
              ? CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY
              : CollisionBehavior.REQUIRED_AND_HIDES_OPTIONAL
      }
      onClick={() => onSelect(place.id)}
    >
      <span
        className={cn("relative block font-display leading-none", dim && "opacity-80")}
        style={{ width, height: labelTop + (selected ? 26 : 18) }}
      >
        <svg
          aria-hidden
          width={width}
          height={Math.round(80 * s)}
          viewBox="0 0 84 80"
          className="absolute left-0 top-0 overflow-visible"
        >
          {/* its shadow, drawn rather than filtered: a CSS drop-shadow on every
              blip costs a filter pass per marker on each frame of a pan */}
          <path d={PIN} transform="translate(0 2.5)" fill="#000" fillOpacity="0.32" />
          {state.status === "open" && (
            <circle
              cx="42"
              cy="38"
              r="29"
              fill="none"
              className={selected ? "stroke-primary" : "stroke-ink"}
              strokeWidth="4"
              strokeDasharray="150 32"
              strokeLinecap="round"
              transform="rotate(-60 42 38)"
            />
          )}
          {state.status === "closing" && (
            <circle
              cx="42"
              cy="38"
              r="29"
              fill="none"
              className="stroke-barbados"
              strokeWidth="4"
              strokeDasharray={`${arc * circumference} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(-90 42 38)"
            />
          )}
          {state.status === "unknown" && (
            <circle cx="42" cy="38" r="29" fill="none" className="stroke-ink" strokeOpacity="0.8" strokeWidth="3" strokeDasharray="4 6" />
          )}
          <path
            d={PIN}
            className={cn(dim ? "fill-pin-dim-border" : "fill-paper", selected ? "stroke-primary" : "stroke-none")}
            strokeWidth="2.5"
          />
          {/* the symbol fills the pin's head: 28 px on a 40 px head, centred on it */}
          <g
            transform="translate(28 20.4) scale(1.17)"
            fill="none"
            className={dim ? "stroke-pin-dim" : activity ? "stroke-glyph-activity" : isSweetOrDrink(glyph) ? "stroke-glyph-sweet" : "stroke-glyph-food"}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={GLYPHS[glyph]} />
          </g>
          {visited ? (
            <>
              <circle cx="61" cy="17" r="10" className="fill-lime stroke-ink" strokeWidth="2" />
              <path d="M56.5 17.2l3 3 5.5-6" fill="none" className="stroke-asphalt" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : (
            <path d={HEART} transform="translate(47.5 4) scale(1.12)" className="fill-primary stroke-ink" strokeWidth="2.2" strokeLinejoin="round" />
          )}
        </svg>
        <span
          style={{ top: labelTop }}
          className={cn(
            "absolute -inset-x-6 whitespace-nowrap text-center font-extrabold tracking-[0.02em] [paint-order:stroke_fill]",
            selected
              ? "text-[17px] [-webkit-text-stroke:4px_var(--asphalt)]"
              : "text-[13px] [-webkit-text-stroke:3px_var(--asphalt)]",
            state.status === "open" ? "text-lime" : state.status === "closing" ? "text-barbados" : "text-ink",
            label && "text-ink",
          )}
        >
          {text}
        </span>
      </span>
    </AdvancedMarker>
  )
}

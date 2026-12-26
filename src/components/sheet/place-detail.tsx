"use client"

import { Bookmark, Check, MapPin, Pencil, X } from "lucide-react"
import { cn } from "cn"
import { Barcode, KV, Rule, StatusText } from "@/components/receipt/receipt"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatCost, formatDuration } from "@/lib/date-mode"
import { DAY, formatClock, hoursForDay } from "@/lib/hours"
import { mapsPlaceUrl } from "@/lib/maps-url"
import { clock, pinStatus, receiptKm } from "@/lib/places/format"
import type { Pin } from "@/lib/places/pins"
import type { Person, PlaceStatus } from "@/lib/places/types"
import { dollars, formatPriceRange } from "@/lib/price"
import { Heart, Hearts } from "@/components/vice/glyphs"
import { GoogleSync } from "./google-sync"

const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

/**
 * Header of a selected place: close, name, status, distance and the two actions.
 * It replaces the list header while a place is open, so it is always the part
 * you grab to move the sheet (it never scrolls), and the actions can never end
 * up below the fold or under the browser bar.
 */
export function PlaceHeader({
  pin,
  people,
  quest = true,
  onClose,
  onEdit,
}: {
  pin: Pin
  people: Person[]
  /** Vice: the quest's lines under the name (phones float them over the map instead) */
  quest?: boolean
  onClose: () => void
  onEdit: () => void
}) {
  const { place, trip } = pin
  const status = pinStatus(pin)
  // Vice theme: the header reads as a quest card, led by the best review
  const lead = questLead(pin, people)
  const leadName = lead?.name ?? null

  return (
    <div className="flex flex-col gap-2.5 pb-3">
      {/* --header-reserve: room for the web panel's own hide button */}
      <div className="flex items-start gap-1.5 pr-[var(--header-reserve,0px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close this place and go back to the list"
          title="Close"
          className="-ml-1.5 flex size-10 shrink-0 items-center justify-center rounded-sm text-ink hover:bg-paper-2"
        >
          <X className="size-5" />
        </button>
        <div className="min-w-0 flex-1 pt-1 vice:pt-0.5">
          {/* Vice: the name sits beside the square tile of a game quest, which
              carries the initial of whose review leads */}
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="hidden size-9 shrink-0 items-center justify-center bg-tint font-display text-[22px] font-extrabold leading-none text-asphalt vice:flex"
            >
              {(leadName ?? place.name).charAt(0).toUpperCase()}
            </span>
            <h2 className="min-w-0 truncate text-[15px] font-bold uppercase leading-snug tracking-[0.04em] vice:text-[24px] vice:font-extrabold vice:leading-tight vice:tracking-[0.01em]">
              {place.name}
            </h2>
          </div>
          <p className="flex min-w-0 items-center gap-2 pt-0.5 text-[12px] leading-relaxed vice:pt-2">
            <VisitBadge status={place.status} />
            <span className="min-w-0 truncate">
              <StatusText tone={status.tone}>{status.text}</StatusText>
              {trip && (
                <span className="text-ink-muted">
                  {" "}
                  · ~{receiptKm(trip.km)} · {trip.minutes} MIN
                </span>
              )}
            </span>
          </p>
          {/* Vice: the quest's lines, in the same column as the name */}
          {quest && lead && <QuestLines lead={lead} className="hidden pt-2.5 vice:flex" />}
        </div>
      </div>

      <div className="flex gap-1.5">
        <a
          href={mapsPlaceUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants(), "h-12 flex-1 text-xs")}
        >
          <MapPin /> Open in Google Maps
        </a>
        <Button
          variant="outline"
          onClick={onEdit}
          aria-label="Edit place"
          className="size-12 [&_svg:not([class*='size-'])]:size-5"
        >
          <Pencil />
        </Button>
      </div>
    </div>
  )
}

type QuestLead = { name: string; rating: number | null; note: string | null }

/** Vice: whose review leads the quest card (the best rated), with their name. */
export function questLead(pin: Pin, people: Person[]): QuestLead | null {
  const lead = [...pin.place.reviews].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0]
  if (!lead) return null
  return {
    name: people.find((p) => p.id === lead.userId)?.name ?? "Partner",
    rating: lead.rating ?? null,
    note: lead.note || null,
  }
}

/** Vice: "+♥ {name} rated it ♥♥♥♥" (or "wants to go") and their note. */
export function QuestLines({ lead, className }: { lead: QuestLead; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p className="flex min-w-0 items-center gap-1.5 text-[14px] leading-none">
        <span aria-hidden className="flex shrink-0 items-center font-display text-[15px] font-extrabold text-primary">
          +<Heart size={14} />
        </span>
        {lead.rating ? (
          <>
            <span className="truncate">{lead.name} rated it</span>
            <span className="shrink-0 pl-1">
              <Hearts rating={lead.rating} size={14} />
            </span>
          </>
        ) : (
          <span className="truncate">{lead.name} wants to go</span>
        )}
      </p>
      {lead.note && <p className="line-clamp-2 text-[14px] leading-snug text-note">{lead.note}</p>}
    </div>
  )
}

/**
 * Been there or not, readable the moment a place opens: solid ink with a check
 * for visited, a dashed outline with a bookmark for wishlist.
 */
function VisitBadge({ status }: { status: PlaceStatus }) {
  const visited = status === "visited"
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-sm text-[11px] font-bold leading-none tracking-[0.12em]",
        visited
          ? "bg-ink px-1.5 py-[4.5px] text-paper vice:!border-lime vice:!bg-lime"
          : "border-[1.5px] border-dashed border-ink px-[4.5px] py-[3px] text-ink vice:!border-primary vice:text-tint",
      )}
    >
      {visited ? (
        <Check aria-hidden className="size-3" strokeWidth={3} />
      ) : (
        <>
          <Bookmark aria-hidden className="size-3 vice:hidden" strokeWidth={2.5} />
          <span className="hidden vice:block">
            <Heart size={12} />
          </span>
        </>
      )}
      {visited ? "VISITED" : "WISHLIST"}
    </span>
  )
}

/** The rest of a selected place, printed as its own receipt below the header. */
export function PlaceDetail({
  pin,
  timeLabel,
  originLabel,
  people,
  userId,
  onEditHours,
}: {
  pin: Pin
  /** e.g. "Tonight 00:30" when looking at a future time; null for now */
  timeLabel: string | null
  originLabel: string
  people: Person[]
  userId: string
  onEditHours: () => void
}) {
  const { place, state, t, trip, arrival } = pin
  const status = pinStatus(pin)
  const day = Math.floor(t / DAY)
  const dayHours = place.hours ? hoursForDay(place.hours, day) : []

  // You first, then your partner; anyone who reviewed but isn't listed shows as "Partner".
  const raters: Person[] = [
    ...people.filter((p) => p.id === userId),
    ...people.filter((p) => p.id !== userId),
    ...place.reviews
      .filter((r) => !people.some((p) => p.id === r.userId))
      .map((r) => ({ id: r.userId, name: "Partner" })),
  ]

  const tags = place.tags.map((tag) => `#${tag.name.replace(/\s+/g, "").toUpperCase()}`)

  return (
    <section aria-label={`${place.name}, details`} className="flex flex-col gap-2.5">
      {/* visited / wishlist now lives in the header badge */}
      {tags.length > 0 && (
        <>
          <Rule />
          <p className="text-center text-[12px] text-ink-muted">{tags.join(" ")}</p>
        </>
      )}

      <Rule />
      <KV label="Status">
        <StatusText tone={status.tone}>
          {status.tone === "open"
            ? "OPEN"
            : status.tone === "soon"
              ? "CLOSING SOON"
              : status.tone === "closed"
                ? "CLOSED"
                : "UNKNOWN"}
        </StatusText>
      </KV>
      {(state.status === "open" || state.status === "closing") && (
        <KV label="Closes">
          <span className="font-bold">{state.closesAt === null ? "NEVER · 24H" : formatClock(state.closesAt)}</span>
        </KV>
      )}
      {state.status === "closed" && state.opensAt !== null && (
        <KV label="Opens">
          <span className="font-bold">{status.text.replace("VOID · OPENS ", "")}</span>
        </KV>
      )}
      <KV label={trip ? "Arrive" : "At"}>
        <span className="font-bold">{trip ? `~${clock(arrival)}` : (timeLabel ?? "NOW").toUpperCase()}</span>
      </KV>
      {trip && (
        <KV label="Distance">
          <span className="font-bold">
            ~{receiptKm(trip.km)} · {trip.minutes} MIN
          </span>
        </KV>
      )}
      {trip && (
        <KV label="From">
          <span className="uppercase">{originLabel}</span>
        </KV>
      )}
      {(place.priceLevel !== null || place.priceRange) && (
        <KV label="Price">
          {dollars(place.priceLevel) && <span className="font-bold">{dollars(place.priceLevel)}</span>}
          {place.priceRange && (
            <span>
              {dollars(place.priceLevel) ? " · " : ""}
              {formatPriceRange(place.priceRange)}
            </span>
          )}
          {place.priceManual !== null && <span className="text-ink-muted"> · SET BY YOU</span>}
        </KV>
      )}
      {place.durationMin !== null && (
        <KV label="You need">
          <span className="font-bold">{formatDuration(place.durationMin)}</span>
          <span> · TIL ~{clock(new Date(arrival.getTime() + place.durationMin * 60_000))}</span>
        </KV>
      )}
      {place.setting && (
        <KV label="Setting">
          <span className="font-bold uppercase">
            {place.setting === "either" ? "Indoor or outdoor" : place.setting}
          </span>
        </KV>
      )}
      {place.estCost !== null && (
        <KV label="Est. cost">
          <span className="font-bold">{formatCost(place.estCost)}</span>
        </KV>
      )}
      {place.bookAhead && (
        <KV label="Booking">
          <span className="font-bold">BOOK AHEAD</span>
        </KV>
      )}
      <KV label={`Hours (${DAY_NAMES[day]})`}>
        <span>
          {dayHours.length ? dayHours.join(", ").toUpperCase() : place.hours ? "CLOSED" : "UNKNOWN"}
          {place.hoursSource === "manual" && <span className="text-ink-muted"> · SET BY YOU</span>}
        </span>
        <button
          type="button"
          onClick={onEditHours}
          className="-my-2 ml-1 inline-flex h-9 items-center px-1.5 text-[11px] font-bold underline underline-offset-2 hover:bg-paper-2"
        >
          {place.hours ? "EDIT" : "SET HOURS"}
        </button>
      </KV>
      {status.tone === "open" && !trip && (
        <p className="text-[11px] text-ink-muted">Set where you start to see distance and arrival time.</p>
      )}

      {raters.length > 0 && (
        <>
          <Rule />
          {raters.map((person) => {
            const review = place.reviews.find((r) => r.userId === person.id)
            const rating = review?.rating
            return (
              <div key={person.id} className="flex flex-col gap-1">
                <KV label={person.name}>
                  {rating ? (
                    <>
                      <span className="tracking-[0.12em] vice:hidden" aria-label={`${rating} of 5 stars`}>
                        {"★".repeat(rating)}
                        <span className="text-rule">{"★".repeat(5 - rating)}</span>
                      </span>
                      {/* Vice: five stars are five hearts */}
                      <span className="hidden vice:inline-flex">
                        <Hearts rating={rating} />
                      </span>
                    </>
                  ) : (
                    <span className="text-ink-muted">NOT RATED</span>
                  )}
                </KV>
                {review?.note && (
                  <p className="whitespace-pre-line pl-[2ch] text-[13px] leading-relaxed">“{review.note}”</p>
                )}
              </div>
            )
          })}
        </>
      )}

      <Barcode className="mt-2 self-center vice:hidden" />
      <p className="text-center text-[11px] tracking-[0.14em] text-ink-muted vice:hidden">
        {place.kind === "activity" ? "TERIMA KASIH · SELAMAT JALAN-JALAN" : "TERIMA KASIH · SELAMAT MAKAN"}
      </p>
      {place.address && <p className="text-center text-[11px] leading-relaxed text-ink-muted">{place.address}</p>}

      <Rule />
      {place.googlePlaceId ? (
        <GoogleSync placeId={place.id} syncedAt={place.googleSyncedAt} />
      ) : (
        <p className="text-[11px] leading-relaxed text-ink-muted">ADDED BY HAND · NOT ON GOOGLE. Google never refreshes it.</p>
      )}
    </section>
  )
}

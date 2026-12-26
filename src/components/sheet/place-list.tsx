"use client"

import { Search, X } from "lucide-react"
import { cn } from "cn"
import { Leader, Mark, Rule, StatusText } from "@/components/receipt/receipt"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { IdeaList } from "@/components/date/idea-list"
import { formatDuration, showInOf, type MapMode } from "@/lib/date-mode"
import type { Idea } from "@/lib/places/types"
import { pinStatus, receiptKm } from "@/lib/places/format"
import { dollars } from "@/lib/price"
import { SORT_LABELS, type Pin, type SortKey } from "@/lib/places/pins"

/** The line items: every place as a numbered receipt row. In Date mode the ideas follow. */
export function PlaceList({
  mode,
  ideas,
  totalIdeas,
  onOpenIdea,
  pins,
  sort,
  onSortChange,
  canSortByDistance,
  totalPlaces,
  openCount,
  timeLabel,
  query,
  onQueryChange,
  onSearchFocus,
  onSearchSubmit,
  filtersPaused,
  onSelect,
  onAdd,
  onAddNamed,
  onOpenFilters,
}: {
  mode: MapMode
  /** ideas to show, already searched and filtered (none in Food) */
  ideas: Idea[]
  /** all ideas, before filters */
  totalIdeas: number
  onOpenIdea: (idea: Idea) => void
  pins: Pin[]
  sort: SortKey
  onSortChange: (sort: SortKey) => void
  canSortByDistance: boolean
  /** all places, before filters — to tell "no places yet" from "nothing matches" */
  totalPlaces: number
  openCount: number
  timeLabel: string
  /** the search over your places; while it has text, the filters step aside */
  query: string
  onQueryChange: (query: string) => void
  /** phones raise the sheet, so the keyboard doesn't cover the results */
  onSearchFocus: () => void
  /** Enter: one result opens, several are shown on the map */
  onSearchSubmit: () => void
  /** searching shows places the filters would hide */
  filtersPaused: boolean
  onSelect: (pin: Pin) => void
  onAdd: () => void
  /** no place matches: add one by that name */
  onAddNamed: (name: string) => void
  onOpenFilters: () => void
}) {
  const date = mode === "date"
  if (totalPlaces + totalIdeas === 0) {
    return date ? (
      <Empty title="NOTHING PLANNED YET" body="Add somewhere to go, or an idea that has no place yet.">
        <Button onClick={onAdd} className="h-11 px-4">
          Add the first one
        </Button>
      </Empty>
    ) : (
      <Empty title="NO ITEMS YET" body="Add the spots from your notes and they'll be printed here.">
        <Button onClick={onAdd} className="h-11 px-4">
          Add your first place
        </Button>
      </Empty>
    )
  }

  const sorts: SortKey[] = canSortByDistance ? ["nearest", "latest", "name"] : ["latest", "name"]
  const searching = query.trim() !== ""

  return (
    <div className="flex flex-col gap-1">
      {/* stays at the top while the list scrolls under it */}
      <form
        role="search"
        className="sticky top-0 z-10 -mx-1 bg-paper px-1 pb-1.5 pt-1"
        onSubmit={(e) => {
          e.preventDefault()
          onSearchSubmit()
        }}
      >
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={onSearchFocus}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault()
                onQueryChange("")
              }
            }}
            placeholder={date ? "Search places, ideas, tags" : "Search your places, tags, notes"}
            aria-label={date ? "Search your places and ideas" : "Search your places"}
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            // the native clear button is replaced by our own, which is bigger
            className="h-11 pl-9 pr-11 text-base [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear the search"
              className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-sm text-ink-muted hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        {searching && filtersPaused && (
          <p className="pt-1.5 text-[12px] text-ink-muted">Filters paused while searching.</p>
        )}
      </form>
      <Rule />
      <div className="flex items-center gap-1 py-1.5" role="radiogroup" aria-label="Sort">
        <span className="mr-1 text-[11px] font-bold tracking-[0.14em] text-ink-muted">SORT</span>
        {sorts.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={sort === key}
            onClick={() => onSortChange(key)}
            className={cn(
              "h-8 rounded-sm px-2.5 text-[11px] font-bold uppercase",
              sort === key ? "bg-ink text-paper" : "text-ink hover:bg-paper-2",
            )}
          >
            {SORT_LABELS[key]}
          </button>
        ))}
      </div>

      {pins.length === 0 && ideas.length > 0 ? (
        // the ideas below are what there is
        <p className="py-3 text-[13px] text-ink-muted">
          {totalPlaces === 0 ? "No places yet, only ideas." : "No place matches."}
        </p>
      ) : pins.length === 0 && searching ? (
        <Empty title={`${date ? "NOTHING" : "NO PLACE"} MATCHING "${query.trim().toUpperCase()}"`} body="It isn't on your list yet.">
          <Button onClick={() => onAddNamed(query.trim())} className="h-11 max-w-full px-4">
            <span className="truncate">Add &ldquo;{query.trim()}&rdquo;</span>
          </Button>
        </Empty>
      ) : pins.length === 0 ? (
        <Empty
          title={`NOTHING FOR ${timeLabel.toUpperCase()}`}
          body="Try another time, or loosen the filters (open only, tags, status)."
        >
          <Button variant="outline" onClick={onOpenFilters} className="h-11 px-4">
            Open filters
          </Button>
        </Empty>
      ) : (
        <ol className="flex flex-col">
          {pins.map((pin, i) => {
            const status = pinStatus(pin)
            const voided = status.tone === "closed"
            const meta = [
              // in Date the minutes that matter are how long you stay, so only those
              !date && pin.trip && status.tone !== "closed" ? `${pin.trip.minutes} MIN` : null,
              dollars(pin.place.priceLevel),
              ...(date
                ? [
                    pin.place.durationMin === null || (pin.needs !== null && status.tone === "soon" && !pin.fits)
                      ? null // the status already says it: "NEEDS 1H 30"
                      : formatDuration(pin.place.durationMin),
                    pin.place.setting === "either" ? null : (pin.place.setting?.toUpperCase() ?? null),
                    pin.place.bookAhead ? "BOOK" : null,
                  ]
                : []),
              pin.place.status === "visited" ? "VISITED" : "WISHLIST",
              date && showInOf(pin.place) === "both" ? "ALSO IN FOOD" : null,
            ].filter(Boolean)
            return (
              <li key={pin.place.id}>
                <button
                  type="button"
                  onClick={() => onSelect(pin)}
                  className="-mx-2 flex w-[calc(100%+1rem)] flex-col gap-1 rounded-sm px-2 py-2.5 text-left hover:bg-paper-2"
                >
                  <Leader
                    className={cn("text-[14px] vice:font-display", voided ? "text-ink-muted" : "font-bold")}
                    left={
                      <>
                        <span className="mr-2 text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                        <span className={cn("uppercase", voided && "line-through")}>{pin.place.name}</span>
                      </>
                    }
                    right={pin.trip ? receiptKm(pin.trip.km) : "—"}
                  />
                  <span className="pl-[3ch] text-[12px] leading-relaxed">
                    <StatusText tone={status.tone}>{status.text}</StatusText>
                    {meta.length > 0 && <span className="text-ink-muted"> · {meta.join(" · ")}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}

      {ideas.length > 0 && (
        <>
          <Rule className="mt-1" />
          <IdeaList ideas={ideas} onOpen={onOpenIdea} />
        </>
      )}

      {pins.length > 0 && (
        <>
          <Rule className="mt-2" />
          <div className="flex justify-between pt-2 text-[13px] text-ink-muted">
            <span>ITEMS</span>
            <span>{pins.length}</span>
          </div>
          <div className="flex items-baseline justify-between text-base font-bold">
            <span>TOTAL OPEN</span>
            <Mark className="text-lg">{openCount}</Mark>
          </div>
          <p className="pt-4 text-center text-[11px] tracking-[0.14em] text-ink-muted vice:hidden">
            {date ? "TERIMA KASIH · SELAMAT JALAN-JALAN" : "TERIMA KASIH · SELAMAT MAKAN"}
          </p>
        </>
      )}
    </div>
  )
}

function Empty({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      <p className="text-sm font-bold tracking-[0.08em]">{title}</p>
      <p className="text-[13px] text-ink-muted">{body}</p>
      <div className="mt-2">{children}</div>
    </div>
  )
}

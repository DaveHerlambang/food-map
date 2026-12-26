"use client"

import { LoaderCircle, Plus, Trash2 } from "lucide-react"
import { cn } from "cn"
import { Heart } from "@/components/vice/glyphs"
import { useState, useTransition } from "react"
import { Rule, SectionLabel } from "@/components/receipt/receipt"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { TagPicker } from "@/components/tags/tag-picker"
import { DetailFields } from "@/components/date/detail-fields"
import { showInOf, type DateDetails } from "@/lib/date-mode"
import { createTag, deletePlace, updatePlace } from "@/lib/actions/places"
import type { Place, PlaceStatus, ShowIn, Tag } from "@/lib/places/types"
import { dollars, formatPriceRange } from "@/lib/price"
import { categoriesFor, CATEGORY_LABELS, type TagCategory } from "@/lib/tag-categories"

export function EditPlaceDrawer({
  place,
  allTags,
  userId,
  open,
  onOpenChange,
  onDeleted,
  onSaved,
}: {
  place: Place | undefined
  allTags: Tag[]
  userId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
  /** after a successful save; `visited` when this save marked it visited */
  onSaved?: (saved: { visited: boolean; rated: boolean; showIn: ShowIn }) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent>
        {/* Popup content unmounts when closed, so the form starts fresh each time. */}
        {place && (
          <EditForm
            place={place}
            allTags={allTags}
            userId={userId}
            onDone={() => onOpenChange(false)}
            onDeleted={onDeleted}
            onSaved={onSaved}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}

const toggle = "rounded-sm border-[1.5px] border-ink text-xs font-bold uppercase transition-colors"
const on = "bg-ink text-paper"
const off = "bg-transparent text-ink hover:bg-paper-2"

function EditForm({
  place,
  allTags,
  userId,
  onDone,
  onDeleted,
  onSaved,
}: {
  place: Place
  allTags: Tag[]
  userId: string
  onDone: () => void
  onDeleted: () => void
  onSaved?: (saved: { visited: boolean; rated: boolean; showIn: ShowIn }) => void
}) {
  const [status, setStatus] = useState<PlaceStatus>(place.status)
  const mine = place.reviews.find((r) => r.userId === userId)
  const [note, setNote] = useState(mine?.note ?? "")
  const [tagIds, setTagIds] = useState(() => new Set(place.tags.map((t) => t.id)))
  const [rating, setRating] = useState<number | null>(mine?.rating ?? null)
  const [price, setPrice] = useState<number | null>(place.priceManual) // null = AUTO (Google's)
  const [showIn, setShowIn] = useState<ShowIn>(showInOf(place))
  const [details, setDetails] = useState<DateDetails>({
    durationMin: place.durationMin,
    setting: place.setting,
    estCost: place.estCost,
    bookAhead: place.bookAhead,
  })
  const [extraTags, setExtraTags] = useState<Tag[]>([]) // created in this session
  const [newTag, setNewTag] = useState("")
  const [newCategory, setNewCategory] = useState<TagCategory>("other")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()
  const [tagging, startTagging] = useTransition()

  // each list has its own kinds of tags; one that is on the place always shows
  const categories = categoriesFor(showIn)
  const tags = [...allTags, ...extraTags.filter((t) => !allTags.some((a) => a.id === t.id))].filter(
    (t) => categories.includes(t.category) || tagIds.has(t.id),
  )

  // What AUTO resolves to, so choosing it is an informed choice.
  const googlePrice = [dollars(place.priceGoogleLevel), place.priceRange ? formatPriceRange(place.priceRange) : null]
    .filter(Boolean)
    .join(" · ")

  function toggleTag(id: number) {
    setTagIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function addTag() {
    const name = newTag.trim()
    if (!name) return
    startTagging(async () => {
      const result = await createTag(name, newCategory)
      if (!result.ok) return setError(result.error)
      setExtraTags((prev) => [...prev, result.tag])
      setTagIds((prev) => new Set(prev).add(result.tag.id))
      setNewTag("")
      setError(null)
    })
  }

  function save() {
    startSaving(async () => {
      const result = await updatePlace(place.id, {
        status,
        tagIds: [...tagIds],
        // kept even if switched back to wishlist, so a mis-tap doesn't lose it
        rating,
        note,
        price,
        showIn,
        details,
      })
      if (!result.ok) return setError(result.error)
      onDone()
      onSaved?.({ visited: place.status !== "visited" && status === "visited", rated: rating !== null, showIn })
    })
  }

  function remove() {
    if (!confirmDelete) return setConfirmDelete(true)
    startSaving(async () => {
      const result = await deletePlace(place.id)
      if (!result.ok) return setError(result.error)
      onDone()
      onDeleted()
    })
  }

  return (
    <>
      <DrawerHeader>
        <DrawerTitle className="truncate">Edit · {place.name}</DrawerTitle>
      </DrawerHeader>

      <div className="flex max-h-[70dvh] flex-col gap-4 overflow-y-auto p-4">
        <Rule />
        <section className="flex flex-col gap-2">
          <SectionLabel>Show in</SectionLabel>
          <div role="group" aria-label="Show in" className="grid grid-cols-3 gap-1.5">
            {(["food", "date", "both"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={showIn === s}
                onClick={() => {
                  setShowIn(s)
                  // a new tag's category has to be one this list has
                  if (!categoriesFor(s).includes(newCategory)) setNewCategory("other")
                }}
                className={cn(toggle, "h-11", showIn === s ? on : off)}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <SectionLabel>Status</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            {(["wishlist", "visited"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={cn(toggle, "h-11", status === s ? on : off)}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        {/* Your rating — only meaningful once you've been there */}
        {status === "visited" && (
          <section className="flex flex-col gap-2">
            <SectionLabel>Your rating</SectionLabel>
            <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  // tap the current rating again to clear it
                  onClick={() => setRating(rating === n ? null : n)}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-sm text-2xl leading-none hover:bg-paper-2",
                    rating !== null && n <= rating ? "text-ink" : "text-rule",
                  )}
                >
                  <span className="vice:hidden">★</span>
                  {/* Vice: hearts instead of stars */}
                  <span className="hidden vice:block">
                    <Heart filled={rating !== null && n <= rating} size={26} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {showIn !== "food" && <DetailFields value={details} onChange={setDetails} booking />}

        {showIn !== "date" && (
        <section className="flex flex-col gap-2">
          <SectionLabel>Price</SectionLabel>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Price">
            {([null, 1, 2, 3, 4] as const).map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={price === v}
                aria-label={v === null ? "Auto, follow Google" : "$".repeat(v)}
                onClick={() => setPrice(v)}
                className={cn(toggle, "h-11 px-1", price === v ? on : off)}
              >
                {v === null ? "AUTO" : "$".repeat(v)}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-ink-muted">
            AUTO follows Google: {googlePrice || "no price listed"}.
          </p>
        </section>
        )}

        <section className="flex flex-col gap-2">
          <SectionLabel>Tags</SectionLabel>
          <TagPicker tags={tags} isSelected={(id) => tagIds.has(id)} onToggle={toggleTag} />
          <div className="flex gap-1.5">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addTag()
                }
              }}
              placeholder="New tag"
              aria-label="New tag"
              maxLength={30}
              className="h-10 text-base"
            />
            <Button
              type="button"
              variant="outline"
              onClick={addTag}
              disabled={tagging || !newTag.trim()}
              className="h-10 px-3 text-xs"
            >
              {tagging ? <LoaderCircle className="animate-spin" /> : <Plus />} Add
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Category of the new tag">
            <span className="mr-1 text-[11px] font-bold tracking-[0.14em] text-ink-muted">NEW TAG IN</span>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={newCategory === c}
                onClick={() => setNewCategory(c)}
                className={cn(
                  "h-7 rounded-sm px-2 text-[11px] font-bold",
                  newCategory === c ? "bg-ink text-paper" : "text-ink hover:bg-paper-2",
                )}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <SectionLabel>Your note</SectionLabel>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={2000}
            aria-label="Your note"
            placeholder={showIn === "date" ? "e.g. go before the evening crowd" : "e.g. heard the duck here is great"}
            className="w-full rounded-sm border-[1.5px] border-ink bg-transparent px-2.5 py-2 text-base outline-none placeholder:text-ink-muted focus-visible:ring-3 focus-visible:ring-ink/30"
          />
        </section>

        {error && (
          <p role="alert" className="text-[13px] font-bold text-barbados">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5 p-4 pt-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Rule className="mb-3" />
        <Button onClick={save} disabled={saving} className="h-12 text-sm">
          {saving && <LoaderCircle className="animate-spin" />} Save
        </Button>
        <Button
          variant="destructive"
          onClick={remove}
          onBlur={() => setConfirmDelete(false)}
          disabled={saving}
          className="h-11 text-xs"
        >
          <Trash2 /> {confirmDelete ? "Tap again to void this place" : "Delete place"}
        </Button>
      </div>
    </>
  )
}

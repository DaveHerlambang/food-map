"use client"

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Plus } from "lucide-react"
import { cn } from "cn"
import { useState } from "react"
import { IdeaForm } from "@/components/date/idea-form"
import { Rule } from "@/components/receipt/receipt"
import { PlaceSearch } from "@/components/search/place-search"
import { addPlaceFromGoogle, type AddPlaceResult } from "@/lib/actions/places"
import type { MapMode } from "@/lib/date-mode"
import type { Idea } from "@/lib/places/types"

type Added = Extract<AddPlaceResult, { ok: true }> & { name: string }

/**
 * Search Google → pick a result → it's pinned. Must be rendered inside
 * <APIProvider>. In Date mode it can also be just an idea, without a place.
 */
export function AddPlaceDrawer({
  open,
  onOpenChange,
  onAdded,
  onAddManually,
  initialQuery,
  mode,
  idea,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdded: (place: Added) => void
  /** not on Google (or in the wrong spot): place it by hand, named after the search */
  onAddManually: (name: string) => void
  /** opened from the list's search: start with that name typed in */
  initialQuery?: string
  /** the list it is added to */
  mode: MapMode
  /** the idea being given a place: the place takes it over */
  idea?: Idea | null
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent>
        {/* content unmounts when closed, so it starts fresh each time */}
        <AddContent
          mode={mode}
          idea={idea ?? null}
          initialQuery={initialQuery}
          onAdded={onAdded}
          onAddManually={onAddManually}
          onClose={() => onOpenChange(false)}
        />
      </DrawerContent>
    </Drawer>
  )
}

function AddContent({
  mode,
  idea,
  initialQuery,
  onAdded,
  onAddManually,
  onClose,
}: {
  mode: MapMode
  idea: Idea | null
  initialQuery?: string
  onAdded: (place: Added) => void
  onAddManually: (name: string) => void
  onClose: () => void
}) {
  const [what, setWhat] = useState<"place" | "idea">("place")
  return (
    <>
      <DrawerHeader>
        <DrawerTitle className="truncate">
          {idea ? `A place for · ${idea.title}` : mode === "date" ? "Add to Date" : "Add a place"}
        </DrawerTitle>
        <DrawerDescription className="text-[12px] text-ink-muted">
          {what === "idea"
            ? "Something to do, without a place. You can give it one later."
            : idea
              ? "The idea's details and note move to the place you pick."
              : "Search Google, tap a result, and it's printed on your map."}
        </DrawerDescription>
      </DrawerHeader>

      {mode === "date" && !idea && (
        <div role="group" aria-label="What to add" className="grid grid-cols-2 gap-1.5 px-4 pt-3">
          {(["place", "idea"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={what === w}
              onClick={() => setWhat(w)}
              className={cn(
                "h-11 rounded-sm border-[1.5px] border-ink text-xs font-bold uppercase transition-colors",
                what === w ? "bg-ink text-paper" : "bg-transparent text-ink hover:bg-paper-2",
              )}
            >
              {w === "place" ? "A place" : "Just an idea"}
            </button>
          ))}
        </div>
      )}

      {what === "idea" ? (
        <IdeaForm initialTitle={initialQuery} onDone={onClose} />
      ) : (
        <>
        {/* flex-1 so a long result list scrolls inside the drawer instead of being cut off */}
        <div className="flex min-h-[55dvh] flex-1 flex-col gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Rule />
          <PlaceSearch
            autoFocus
            initialQuery={initialQuery}
            placeholder={mode === "date" ? "e.g. museum, park, karaoke" : "e.g. Bebek Sinjay Kenjeran"}
            onPick={async (s, token) => {
              const result = await addPlaceFromGoogle(s.placeId, token, mode, idea?.id ?? null)
              if (!result.ok) return result.error
              onClose()
              onAdded({ ...result, name: s.main })
              return null
            }}
            emptyText="NO MATCH ON GOOGLE."
            footer={(query) => (
              <button
                type="button"
                onClick={() => onAddManually(query.trim())}
                className="flex h-11 shrink-0 items-center justify-between gap-2 rounded-sm border-[1.5px] border-dashed border-ink px-3 text-left text-xs font-bold uppercase hover:bg-paper-2"
              >
                <span>
                  Not on Google? <span className="underline underline-offset-2">Add it yourself</span>
                </span>
                <Plus className="size-4 shrink-0" />
              </button>
            )}
          />
        </div>
        </>
      )}
    </>
  )
}

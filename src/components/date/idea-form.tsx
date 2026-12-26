"use client"

import { Check, LoaderCircle, MapPin, RotateCcw, Trash2 } from "lucide-react"
import { useState, useTransition } from "react"
import { Rule, SectionLabel } from "@/components/receipt/receipt"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { deleteIdea, saveIdea, setIdeaDone } from "@/lib/actions/ideas"
import { NO_DETAILS, type DateDetails } from "@/lib/date-mode"
import type { Idea } from "@/lib/places/types"
import { DetailFields } from "./detail-fields"

/**
 * An idea's fields; only the title is needed. Without `idea` it adds one. For
 * one that exists, it can also be given a place, marked done, or deleted.
 */
export function IdeaForm({
  idea,
  initialTitle = "",
  onDone,
  onGivePlace,
}: {
  idea?: Idea
  initialTitle?: string
  onDone: () => void
  onGivePlace?: (idea: Idea) => void
}) {
  const [title, setTitle] = useState(idea?.title ?? initialTitle)
  const [note, setNote] = useState(idea?.note ?? "")
  const [details, setDetails] = useState<DateDetails>(
    idea ? { ...NO_DETAILS, durationMin: idea.durationMin, setting: idea.setting, estCost: idea.estCost } : NO_DETAILS,
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()

  const fields = { title, note, durationMin: details.durationMin, setting: details.setting, estCost: details.estCost }

  const changed =
    idea !== undefined &&
    (title !== idea.title ||
      note !== (idea.note ?? "") ||
      details.durationMin !== idea.durationMin ||
      details.setting !== idea.setting ||
      details.estCost !== idea.estCost)

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, then: () => void = onDone) {
    startSaving(async () => {
      const result = await action()
      if (!result.ok) return setError(result.error)
      then()
    })
  }

  return (
    <>
      <div className="flex max-h-[62dvh] flex-col gap-4 overflow-y-auto p-4">
        {idea && <Rule />}
        <label className="flex flex-col gap-2">
          <SectionLabel>What is it</SectionLabel>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="e.g. Picnic at sunset"
            className="h-11 text-base"
          />
        </label>
        <DetailFields value={details} onChange={setDetails} />
        <label className="flex flex-col gap-2">
          <SectionLabel>Note</SectionLabel>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="e.g. bring the mat"
            className="w-full rounded-sm border-[1.5px] border-ink bg-transparent px-2.5 py-2 text-base outline-none placeholder:text-ink-muted focus-visible:ring-3 focus-visible:ring-ink/30"
          />
        </label>
        {error && (
          <p role="alert" className="text-[13px] font-bold text-barbados">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5 p-4 pt-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Rule className="mb-3" />
        <Button
          onClick={() => run(() => saveIdea(idea?.id ?? null, fields))}
          disabled={saving || !title.trim()}
          className="h-12 text-sm"
        >
          {saving && <LoaderCircle className="animate-spin" />} {idea ? "Save" : "Save idea"}
        </Button>
        {idea && (
          <>
            <div className="flex gap-1.5">
              {/* what was typed is saved first: the place takes over what is saved */}
              <Button
                variant="outline"
                disabled={saving || !title.trim()}
                onClick={() => {
                  const give = () => onGivePlace?.({ ...idea, title: title.trim() })
                  if (changed) run(() => saveIdea(idea.id, fields), give)
                  else give()
                }}
                className="h-11 flex-1 text-xs"
              >
                <MapPin /> Give it a place
              </Button>
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => run(() => setIdeaDone(idea.id, idea.doneAt === null))}
                className="h-11 flex-1 text-xs"
              >
                {idea.doneAt === null ? <Check /> : <RotateCcw />} {idea.doneAt === null ? "Done it" : "Not done yet"}
              </Button>
            </div>
            <Button
              variant="destructive"
              disabled={saving}
              onClick={() => (confirmDelete ? run(() => deleteIdea(idea.id)) : setConfirmDelete(true))}
              onBlur={() => setConfirmDelete(false)}
              className="h-11 text-xs"
            >
              <Trash2 /> {confirmDelete ? "Tap again to void this idea" : "Delete idea"}
            </Button>
          </>
        )}
      </div>
    </>
  )
}

/** An idea from the list, opened. */
export function IdeaDrawer({
  idea,
  open,
  onOpenChange,
  onGivePlace,
}: {
  idea: Idea | undefined
  open: boolean
  onOpenChange: (open: boolean) => void
  onGivePlace: (idea: Idea) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent>
        {idea && (
          <>
            <DrawerHeader>
              <DrawerTitle className="truncate">Idea · {idea.title}</DrawerTitle>
            </DrawerHeader>
            <IdeaForm idea={idea} onDone={() => onOpenChange(false)} onGivePlace={onGivePlace} />
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}

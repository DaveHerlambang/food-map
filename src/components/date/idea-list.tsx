"use client"

import { cn } from "cn"
import { SectionLabel } from "@/components/receipt/receipt"
import { formatCost, formatDuration } from "@/lib/date-mode"
import type { Idea } from "@/lib/places/types"

/** Date mode: ideas without a place, as ticket stubs under the places. */
export function IdeaList({ ideas, onOpen }: { ideas: Idea[]; onOpen: (idea: Idea) => void }) {
  return (
    <section aria-label="Ideas" className="flex flex-col gap-2 pt-3">
      <SectionLabel>Ideas, no place yet</SectionLabel>
      <ul className="flex flex-col gap-2">
        {ideas.map((idea) => {
          const done = idea.doneAt !== null
          const meta = [
            done ? "done" : null,
            idea.setting === "either" ? "indoor or outdoor" : idea.setting,
            idea.durationMin === null ? null : formatDuration(idea.durationMin),
            idea.estCost === null ? null : formatCost(idea.estCost),
          ].filter(Boolean)
          return (
            <li key={idea.id}>
              <button
                type="button"
                onClick={() => onOpen(idea)}
                className="ticket flex min-h-14 w-full flex-col justify-center gap-0.5 bg-paper-2 px-4 py-2 text-left [--notch-r:6px] [--notch-y:50%] hover:bg-rule/60 focus-visible:underline"
              >
                <span
                  className={cn(
                    "text-[14px] uppercase vice:font-display vice:text-[16px]",
                    done ? "text-ink-muted line-through" : "font-bold",
                  )}
                >
                  {idea.title}
                </span>
                {(meta.length > 0 || idea.note) && (
                  <span className="line-clamp-1 text-[12px] text-ink-muted">
                    {meta.length > 0 ? meta.join(" · ").toUpperCase() : idea.note}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

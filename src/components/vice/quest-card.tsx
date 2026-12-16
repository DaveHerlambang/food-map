"use client"

import { QuestLines, questLead } from "@/components/sheet/place-detail"
import type { Pin } from "@/lib/places/pins"
import type { Person } from "@/lib/places/types"

/**
 * Vice on phones: the open place's quest (whose review leads, their hearts and
 * note) floats over the map like a game's objective, so the sheet's header
 * stays short. Tapping it pulls the sheet up to the place's details.
 * Nothing to show when no one has rated it or written a note.
 */
export function QuestCard({ pin, people, onOpen }: { pin: Pin; people: Person[]; onOpen: () => void }) {
  const lead = questLead(pin, people)
  if (!lead) return null
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Show ${pin.place.name}`}
      className="pointer-events-auto flex w-full max-w-sm flex-col gap-1.5 rounded-[4px] border-[1.5px] border-primary bg-paper/95 px-3.5 py-2.5 text-left text-ink shadow-[0_1px_2px_rgba(0,0,0,0.25),0_4px_12px_rgba(0,0,0,0.18)] animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none"
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="shrink-0 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-tint">Quest</span>
        <span className="truncate font-display text-[15px] font-extrabold uppercase tracking-[0.02em]">{pin.place.name}</span>
      </span>
      {/* body text, not the condensed face every button gets in Vice */}
      <QuestLines lead={lead} className="font-sans" />
    </button>
  )
}

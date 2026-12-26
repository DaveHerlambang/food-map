"use client"

import { cn } from "cn"
import { MAP_MODES, type MapMode } from "@/lib/date-mode"

export const MODE_LABELS: Record<MapMode, string> = { food: "FOOD", date: "DATE" }

/**
 * The two lists as folder tabs standing on the receipt's top edge, so they
 * take no room in it and stay in reach however far the sheet is pulled up.
 */
export function ModeTabs({
  mode,
  onChange,
  className,
}: {
  mode: MapMode
  onChange: (mode: MapMode) => void
  className?: string
}) {
  return (
    <div role="group" aria-label="List" className={cn("flex gap-1", className)}>
      {MAP_MODES.map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
          className={cn(
            "flex h-11 min-w-[4.5rem] items-center justify-center rounded-t-[5px] px-4 text-[13px] font-bold tracking-[0.1em] outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring",
            mode === m
              ? "bg-paper text-ink shadow-[inset_0_4px_0_var(--lime)] vice:!bg-primary vice:!text-primary-foreground vice:shadow-none"
              : "bg-paper-2 text-ink-muted hover:text-ink",
          )}
        >
          {MODE_LABELS[m]}
        </button>
      ))}
    </div>
  )
}

"use client"

import { cn } from "cn"
import { SectionLabel } from "@/components/receipt/receipt"
import { Input } from "@/components/ui/input"
import { costText, DURATIONS, formatDuration, parseCost, SETTINGS, type DateDetails } from "@/lib/date-mode"

const toggle = "h-11 rounded-sm border-[1.5px] border-ink px-1 text-xs font-bold uppercase transition-colors"
const on = "bg-ink text-paper"
const off = "bg-transparent text-ink hover:bg-paper-2"

/** One row of choices; tapping the chosen one again clears it. */
function Choice<T extends string | number>({
  label,
  options,
  value,
  format,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T | null
  format: (option: T) => string
  onChange: (value: T | null) => void
}) {
  return (
    <section className="flex flex-col gap-2">
      <SectionLabel>{label}</SectionLabel>
      <div
        role="group"
        aria-label={label}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(value === o ? null : o)}
            className={cn(toggle, value === o ? on : off)}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </section>
  )
}

/** How long, indoor or outdoor, what it costs, and (places only) booking. All optional. */
export function DetailFields({
  value,
  onChange,
  booking = false,
}: {
  value: DateDetails
  onChange: (value: DateDetails) => void
  booking?: boolean
}) {
  const set = (patch: Partial<DateDetails>) => onChange({ ...value, ...patch })
  return (
    <>
      <Choice
        label="Duration"
        options={DURATIONS}
        value={value.durationMin}
        format={formatDuration}
        onChange={(durationMin) => set({ durationMin })}
      />
      <Choice
        label="Setting"
        options={SETTINGS}
        value={value.setting}
        format={(s) => s}
        onChange={(setting) => set({ setting })}
      />
      <div className={cn("grid gap-3", booking && "grid-cols-2")}>
        <label className="flex flex-col gap-2">
          <SectionLabel>Est. cost, in total</SectionLabel>
          <span className="relative">
            <span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-ink-muted">
              Rp
            </span>
            <Input
              inputMode="numeric"
              autoComplete="off"
              aria-label="Estimated cost in rupiah, in total"
              value={costText(value.estCost)}
              onChange={(e) => set({ estCost: parseCost(e.target.value) })}
              placeholder="0 = free"
              className="h-11 pl-10 text-base"
            />
          </span>
        </label>
        {booking && (
          <section className="flex flex-col gap-2">
            <SectionLabel>Booking</SectionLabel>
            <button
              type="button"
              aria-pressed={value.bookAhead}
              onClick={() => set({ bookAhead: !value.bookAhead })}
              className={cn(toggle, value.bookAhead ? on : off)}
            >
              Book ahead
            </button>
          </section>
        )}
      </div>
    </>
  )
}

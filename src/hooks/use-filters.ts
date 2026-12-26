"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { isMapMode, type MapMode } from "@/lib/date-mode"
import { filtersForSwitch, parseFilters, serializeFilters, type Filters } from "@/lib/filters"
import { usePersistentFlag } from "./use-persistent-flag"

/**
 * Filter state, mirrored to the URL (?at=22:00&stay=60&open=1…) so a refresh
 * keeps it and a link can be shared. Uses the native History API, which
 * Next.js syncs with useSearchParams without refetching the page.
 *
 * Also which list is shown (Food or Date): the one in the link if it names
 * one, else the last one used on this device.
 */
export function useFilters() {
  const params = useSearchParams()
  const [filters, setFilters] = useState<Filters>(() =>
    parseFilters(new URLSearchParams(params.toString())),
  )
  const [linkMode] = useState(() => params.get("mode"))
  const [isDate, setIsDate] = usePersistentFlag("foodmap.dateMode")
  const mode: MapMode = isDate ? "date" : "food"

  useEffect(() => {
    if (isMapMode(linkMode)) setIsDate(linkMode === "date")
  }, [linkMode, setIsDate])

  useEffect(() => {
    const p = new URLSearchParams(serializeFilters(filters))
    // named whenever it matters: filters belong to a list, a bare link to neither
    if (mode === "date" || p.size > 0) p.set("mode", mode)
    const next = p.size > 0 ? `?${p}` : window.location.pathname
    const current = window.location.search || window.location.pathname
    if (next !== current) window.history.replaceState(null, "", next)
  }, [filters, mode])

  function setMode(next: MapMode) {
    if (next === mode) return
    setIsDate(next === "date")
    setFilters(filtersForSwitch)
  }

  return { filters, setFilters, mode, setMode }
}

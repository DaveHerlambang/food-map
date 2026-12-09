"use client"

import { useEffect } from "react"
import { usePersistentFlag } from "./use-persistent-flag"

/** localStorage key; also read by the inline script in the root layout. */
export const VICE_KEY = "foodmap.vice"

/**
 * The Vice theme (a game-map look) on or off, remembered in this browser. Off
 * is the receipt look. Mirrors the choice onto <html data-look="vice"> so CSS
 * tokens and `vice:` variants switch the whole app. Light and dark still
 * apply on top of it (Vice Day and Vice Night).
 */
export function useLook(): [boolean, (vice: boolean) => void] {
  const [vice, setVice] = usePersistentFlag(VICE_KEY)

  useEffect(() => {
    if (vice) document.documentElement.dataset.look = "vice"
    else delete document.documentElement.dataset.look
  }, [vice])

  return [vice, setVice]
}

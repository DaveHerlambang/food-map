"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

/** iOS Safari: the compass needs a permission asked from a tap. */
type IOSOrientationEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">
}

const needsPermission = () =>
  typeof window !== "undefined" &&
  "DeviceOrientationEvent" in window &&
  typeof (DeviceOrientationEvent as IOSOrientationEvent).requestPermission === "function"

// Whether iOS said yes, shared by whoever asks (the locate button) and whoever
// listens (the location marker), without the map shell holding the state.
let granted = false
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Asks for the compass where the browser wants a tap first (iOS). Call it from
 * the tap's handler itself; elsewhere it does nothing.
 */
export function requestCompass() {
  if (!needsPermission() || granted) return
  ;(DeviceOrientationEvent as IOSOrientationEvent)
    .requestPermission!()
    .then((result) => {
      granted = result === "granted"
      listeners.forEach((listener) => listener())
    })
    .catch(() => {}) // dismissed: no arrow
}

/**
 * Which way the phone points, in degrees clockwise from north, for the arrow
 * on your location. null until a compass reading comes in (laptops have none).
 *
 * Android Chrome sends `deviceorientationabsolute` without asking; iOS waits
 * for requestCompass() from a tap (the locate button). Used inside the marker
 * itself, so a turn re-renders the arrow and nothing else.
 *
 * The angle is kept continuous (359° → 361°, not back to 1°) so the arrow
 * turns the short way, and only changes in steps of 4° to spare renders.
 */
export function useHeading(active: boolean): number | null {
  const [heading, setHeading] = useState<number | null>(null)
  const allowed = useSyncExternalStore(
    subscribe,
    () => granted,
    () => false,
  )

  useEffect(() => {
    if (!active || !("DeviceOrientationEvent" in window)) return
    if (needsPermission() && !allowed) return

    function onOrientation(e: DeviceOrientationEvent) {
      const ios = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
      const compass =
        typeof ios === "number" ? ios : e.absolute && e.alpha !== null ? 360 - e.alpha : null
      if (compass === null) return
      // the screen may be turned sideways
      const angle = (compass + (screen.orientation?.angle ?? 0)) % 360
      setHeading((prev) => {
        if (prev === null) return angle
        const delta = ((angle - prev + 540) % 360) - 180 // shortest way, -180..180
        return Math.abs(delta) < 4 ? prev : prev + delta
      })
    }

    // Android: absolute readings have their own event; iOS uses the plain one
    const event = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation"
    window.addEventListener(event, onOrientation as EventListener)
    return () => window.removeEventListener(event, onOrientation as EventListener)
  }, [active, allowed])

  return active ? heading : null
}

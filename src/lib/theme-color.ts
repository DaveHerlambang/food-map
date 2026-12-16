/**
 * The browser's bar color (meta theme-color) per look and map theme: the map's
 * own land color, so the bar runs into the map under it. Keep in step with
 * --map in globals.css.
 */
export const THEME_COLORS = {
  receipt: { dark: "#17171a", light: "#ddd6c7" },
  vice: { dark: "#262b45", light: "#c8cddd" },
} as const

export function themeColor(vice: boolean, light: boolean): string {
  return THEME_COLORS[vice ? "vice" : "receipt"][light ? "light" : "dark"]
}

/** Updates the page's theme-color meta after a switch in the menu. */
export function applyThemeColor(vice: boolean, light: boolean) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor(vice, light))
}

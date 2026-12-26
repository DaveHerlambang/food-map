"use server"

import { refresh } from "next/cache"
import { getMember } from "@/lib/auth"
import { cleanDetails } from "@/lib/date-mode"
import { isUuid } from "@/lib/geo"
import type { Setting } from "@/lib/places/types"

export type IdeaInput = {
  title: string
  note: string
  durationMin: number | null
  setting: Setting | null
  estCost: number | null
}

type Result = { ok: true } | { ok: false; error: string }

/** Adds an idea, or saves changes to one (`id`). Ideas are shared: either member can change them. */
export async function saveIdea(id: string | null, input: IdeaInput): Promise<Result> {
  const member = await getMember()
  if (!member) return { ok: false, error: "Not signed in." }
  if (id !== null && !isUuid(id)) return { ok: false, error: "Invalid idea." }

  const title = typeof input.title === "string" ? input.title.trim().replace(/\s+/g, " ") : ""
  if (!title || title.length > 80) return { ok: false, error: "Give it a title (up to 80 characters)." }
  const note = typeof input.note === "string" ? input.note.trim().slice(0, 2000) : ""
  const details = cleanDetails({ ...input, bookAhead: false })
  if (!details) return { ok: false, error: "These details don't look right." }

  const row = {
    title,
    note: note || null,
    duration_min: details.durationMin,
    setting: details.setting,
    est_cost: details.estCost,
  }
  if (id === null) {
    const { error } = await member.supabase.from("date_ideas").insert(row)
    if (error) return fail("add", error)
  } else {
    const { data, error } = await member.supabase.from("date_ideas").update(row).eq("id", id).select("id")
    if (error) return fail("save", error)
    if (!data?.length) return { ok: false, error: "This idea no longer exists." }
  }

  refresh()
  return { ok: true }
}

export async function setIdeaDone(id: string, done: boolean): Promise<Result> {
  const member = await getMember()
  if (!member) return { ok: false, error: "Not signed in." }
  if (!isUuid(id) || typeof done !== "boolean") return { ok: false, error: "Invalid idea." }

  const { data, error } = await member.supabase
    .from("date_ideas")
    .update({ done_at: done ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id")
  if (error) return fail("done", error)
  if (!data?.length) return { ok: false, error: "This idea no longer exists." }

  refresh()
  return { ok: true }
}

export async function deleteIdea(id: string): Promise<Result> {
  const member = await getMember()
  if (!member) return { ok: false, error: "Not signed in." }
  if (!isUuid(id)) return { ok: false, error: "Invalid idea." }

  const { error } = await member.supabase.from("date_ideas").delete().eq("id", id)
  if (error) return fail("delete", error)

  refresh()
  return { ok: true }
}

function fail(step: string, error: { message: string }): { ok: false; error: string } {
  console.error(`[ideas] ${step}:`, error)
  return { ok: false, error: "Couldn't save. Try again." }
}

import { Heart } from "@/components/vice/glyphs"

/** Vice: the big gold banner after a place is first marked visited. */
export function VisitedBanner({ name, rated }: { name: string; rated: boolean }) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-1 border-y-2 border-[#FFC93C] bg-[#1E2238]/90 px-4 py-3 text-center shadow-[0_4px_16px_rgba(0,0,0,0.35)] animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
      <span className="font-display text-[40px] font-extrabold uppercase italic leading-none tracking-[0.04em] text-[#FFC93C] [text-shadow:0_2px_0_#7a4d00,0_0_14px_rgba(255,201,60,0.35)]">
        Visited
      </span>
      <span className="flex max-w-full items-center gap-1.5 text-[12px] font-semibold text-white">
        <span className="flex shrink-0 items-center font-display text-[14px] font-extrabold text-[#E5639A]">
          +<Heart filled size={13} />
        </span>
        <span className="truncate">{name}</span>
        <span className="shrink-0 text-[#B7BDD8]">· {rated ? "your rating saved" : "marked visited"}</span>
      </span>
    </div>
  )
}

/** Vice: the small toast after a place is added, with a teal rule on top. */
export function AddedToast({ name }: { name: string }) {
  return (
    <div className="flex max-w-full flex-col gap-0.5 rounded-[4px] border-t-[3px] border-[#3FD0B4] bg-paper px-3.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.25),0_4px_12px_rgba(0,0,0,0.18)] animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none">
      <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#3FD0B4]">
        Place added
      </span>
      <span className="truncate text-[13px] text-ink">
        <span className="font-semibold">{name}</span> is on the map
      </span>
    </div>
  )
}

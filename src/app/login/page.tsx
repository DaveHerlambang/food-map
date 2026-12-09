import { Barcode, ReceiptCard, Rule } from "@/components/receipt/receipt"
import { ViceBackdrop } from "@/components/vice/vice-backdrop"
import { LoginForm } from "./login-form"

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-map px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <ViceBackdrop />
      <ReceiptCard className="relative z-10">
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-[0.16em]">FOOD MAP</h1>
          <p className="mt-1 text-[11px] tracking-[0.12em] text-ink-muted">A TABLE FOR TWO · MEMBERS ONLY</p>
        </div>
        {/* Vice theme: the sign-in reads as the first objective of the game */}
        <div className="hidden flex-col gap-0.5 bg-paper-2 px-3 py-2.5 vice:flex">
          <span className="font-display text-[13px] font-extrabold tracking-[0.12em] text-lime">OBJECTIVE</span>
          <span className="text-sm">Sign in and find somewhere still open.</span>
        </div>
        <Rule />
        <LoginForm />
        <Rule />
        <Barcode className="self-center vice:hidden" />
        <p className="text-center text-[11px] tracking-[0.14em] text-ink-muted vice:hidden">TERIMA KASIH · SELAMAT MAKAN</p>
      </ReceiptCard>
    </main>
  )
}

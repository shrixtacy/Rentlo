import { Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[900px] px-6 py-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ■ Legal
          </div>
          <h1 className="mt-2 text-[42px] font-bold tracking-tight">Terms &amp; Conditions</h1>
          <p className="mt-2 text-[14px] text-[var(--ink-2)]">Last updated: December 2026</p>

          <div className="mt-8 flex flex-col gap-5">
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">1. Platform Role &amp; Eligibility</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Rentlo connects local gear owners (Hosts) and borrowers (Renters). Members must provide accurate profile details and use either Email OTP or Google OAuth authentication.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">2. Commission &amp; Rentlo Vault Payouts</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Hosts select either a Per-Day model (2% platform fee) or a Per-Month model (20% platform fee). Net rental earnings are credited to the Host’s Rentlo Vault and may be withdrawn via UPI, Bank transfer, or 1:1 Gift Cards.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">3. Vice-Versa QR Handover &amp; Return</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Renters must scan the Host’s Handover QR Pass at pickup to start the rental timer, and Hosts must scan the Renter’s Return QR Pass upon return to mark the booking completed and settle security deposits.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">4. Damage, Extensions &amp; Conduct</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Renters are responsible for returning items in the same condition verified at pickup. Extensions require Host approval and additional payment. Fraudulent activity or bypassing platform safety checks may result in account suspension.
              </p>
            </Card>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

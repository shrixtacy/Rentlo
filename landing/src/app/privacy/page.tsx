import { Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[900px] px-6 py-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ■ Legal
          </div>
          <h1 className="mt-2 text-[42px] font-bold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-[14px] text-[var(--ink-2)]">Last updated: December 2026</p>

          <div className="mt-8 flex flex-col gap-5">
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">1. Information We Collect</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                We collect your name, email address, profile avatar, neighborhood location coordinates (when enabled for nearby discovery &amp; hotspots), listing photos uploaded to Cloudinary, and booking/transaction records.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">2. Financial &amp; Confidential Data Protection</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Payments are processed securely via Razorpay. Your saved payout details (UPI ID, bank account numbers, Vault balance, and transaction history) are strictly private and never exposed on public profiles.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">3. AI Features, Chat &amp; Video Meet</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                Handover photos and meeting transcripts submitted to Gemini Rentlo AI are used solely to generate condition verification scores, gear recommendations, and in-chat meeting summaries.
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-[18px] font-bold">4. Contact &amp; Data Requests</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                To request account deletion or a copy of your data, email us at{' '}
                <a href="mailto:support@rentlo.app" className="font-semibold underline">
                  support@rentlo.app
                </a>.
              </p>
            </Card>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

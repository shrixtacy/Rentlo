import Link from 'next/link';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

export default function AboutPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 py-10 md:px-8">
        <section className="rounded-[28px] border border-[var(--line)] bg-[var(--bg-surface)] p-8 md:p-14">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ■ About Rentlo
          </div>
          <h1 className="mt-3 max-w-3xl text-[40px] font-bold leading-tight tracking-tight md:text-[56px]">
            Peer-to-peer rental infrastructure built for local trust.
          </h1>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[var(--ink-2)]">
            Millions of cameras, power tools, camping tents, and electronics sit idle in closets
            every week while neighbors buy brand-new gear for one-off projects. Rentlo replaces
            risky classifieds and informal cash deposits with verified identities, atomic date
            locking, and Razorpay escrow protection.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`${appUrl}/login?mode=register`}>
              <Button size="lg">Create your account</Button>
            </a>
            <Link href="/contact">
              <Button size="lg" variant="secondary">
                Contact our team
              </Button>
            </Link>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          <Card>
            <div className="font-mono text-[11px] uppercase text-[var(--ink-2)]">01 / Escrow</div>
            <h2 className="mt-2 text-[22px] font-semibold">Protected deposits &amp; payouts</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
              Rental fees and refundable security deposits are held securely via Razorpay until
              pickup and return checklists are confirmed by both sides.
            </p>
          </Card>
          <Card>
            <div className="font-mono text-[11px] uppercase text-[var(--ink-2)]">02 / Affordability</div>
            <h2 className="mt-2 text-[22px] font-semibold">Access without ownership</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
              Renters save up to 80% compared to buying new gear for a weekend, while owners turn
              idle equipment into steady monthly income.
            </p>
          </Card>
          <Card>
            <div className="font-mono text-[11px] uppercase text-[var(--ink-2)]">03 / Verification</div>
            <h2 className="mt-2 text-[22px] font-semibold">Verified community &amp; proof</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
              Identity checks, two-way ratings, and timestamped handover photos keep every rental
              transparent and accountable.
            </p>
          </Card>
        </section>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

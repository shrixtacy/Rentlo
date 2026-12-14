import Link from 'next/link';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

const STEPS = [
  {
    num: '01',
    title: 'Browse verified gear or list your own in minutes',
    body: 'Search cameras, power tools, camping gear, or electronics by city and dates—or upload photos via Cloudinary and set your daily rate and refundable deposit.',
  },
  {
    num: '02',
    title: 'Book dates with atomic availability locking',
    body: 'Pick your pickup and return dates. Rentlo locks the calendar range at checkout so no two renters can ever book the same item on overlapping days.',
  },
  {
    num: '03',
    title: 'Pay securely through Razorpay escrow',
    body: 'Your rental fee and refundable security deposit are held safely in escrow while you coordinate pickup with the owner via in-app chat.',
  },
  {
    num: '04',
    title: 'Photo-verified handover, return & instant release',
    body: 'Log item condition at pickup and return with timestamped photos. Once returned safely, the deposit is refunded and the owner payout is released.',
  },
];

export default function HowItWorksPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1000px] px-6 py-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
          ■ Workflow
        </div>
        <h1 className="mt-2 text-[42px] font-bold tracking-tight">How Rentlo works</h1>
        <p className="mt-2 text-[16px] text-[var(--ink-2)]">
          From finding nearby gear to escrow checkout, photo-verified handovers, and deposit release.
        </p>

        <div className="mt-10 flex flex-col gap-5">
          {STEPS.map((s) => (
            <Card key={s.num} className="flex flex-col gap-2 p-6 md:flex-row md:items-start md:gap-6">
              <span className="font-mono text-[24px] font-bold text-[var(--focus)]">{s.num}</span>
              <div>
                <h2 className="text-[20px] font-semibold">{s.title}</h2>
                <p className="mt-1 text-[14px] text-[var(--ink-2)]">{s.body}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10 flex gap-3">
          <a href={`${appUrl}/login?mode=register`}>
            <Button size="lg">Get started free</Button>
          </a>
          <Link href="/pricing">
            <Button size="lg" variant="secondary">
              View pricing
            </Button>
          </Link>
        </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

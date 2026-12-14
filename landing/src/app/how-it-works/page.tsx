import Link from 'next/link';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

const STEPS = [
  {
    num: '01',
    title: 'Discover on Live GPS Map or ask Gemini Rentlo AI',
    body: 'Browse verified gear near you with real-time GPS hotspots, filter by All / Rented / Available, or ask Gemini Rentlo AI what gear you need for a party, shoot, or trek.',
  },
  {
    num: '02',
    title: 'Chat live, hop on a Video Meet & verify condition',
    body: 'Message hosts with WhatsApp-style live typing sync, inspect condition scores via Gemini AI, or start a WebRTC Video Meet that saves an AI summary directly in chat.',
  },
  {
    num: '03',
    title: 'Pay via Razorpay Checkout & scan the Host Handover QR',
    body: 'Complete checkout with refundable deposit protection. Meet your neighbor and scan the Host’s Handover QR Pass to start the live rental timer and celebrate the handover.',
  },
  {
    num: '04',
    title: 'Extend anytime or show your Return QR Pass for mutual reviews',
    body: 'Need extra days? Send an extension request in-app. When returning, tap Return Item to display your Return QR Pass—once the host scans it, deposits settle, Vault payouts unlock, and both parties leave mutual 5★ reviews.',
  },
];

const HOST_HIGHLIGHTS = [
  { label: 'Unique Item IDs', detail: 'Every hosted item gets a deterministic code (e.g. SHRI00010001) for effortless tracking.' },
  { label: 'On/Off-Rent Toggle', detail: 'Control listing visibility anytime from the Rentals page—items default to Off-Rent until you publish.' },
  { label: 'Auto-Saved Drafts', detail: 'Never lose progress while hosting; form fields and photos persist offline automatically.' },
  { label: 'Eco-Points Rewards', detail: 'Earn +10 pts on signup, +20 pts per hosted item, +5 pts per rental, and +5 pts weekly streaks.' },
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
            From live GPS discovery and Gemini AI checks to vice-versa QR passes, Vault payouts, and mutual reviews.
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

          <div className="mt-12">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Built for Hosts
            </div>
            <h2 className="mt-2 text-[28px] font-bold tracking-tight">Smart tools for every lender</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {HOST_HIGHLIGHTS.map((item) => (
                <Card key={item.label} className="p-5">
                  <h3 className="text-[16px] font-bold">{item.label}</h3>
                  <p className="mt-1 text-[13px] text-[var(--ink-2)]">{item.detail}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`${appUrl}/register`}>
              <Button size="lg">Get started free</Button>
            </a>
            <Link href="/pricing">
              <Button size="lg" variant="secondary">View Pricing &amp; Vault Fees</Button>
            </Link>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

import Link from 'next/link';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

const VALUES = [
  {
    title: 'Access Over Ownership',
    body: 'Why let a ₹90,000 camera, drill, or DJ speaker sit in a closet 350 days a year? Rentlo turns idle gear into neighborhood income.',
  },
  {
    title: 'Verified Vice-Versa Trust',
    body: 'Dual QR Handover & Return passes, Gemini AI condition scoring, and mutual reviews ensure both host and renter are protected at every step.',
  },
  {
    title: 'Eco-Living With Real Rewards',
    body: 'Sharing reduces manufacturing waste. Every hosted item (+20 pts), rental (+5 pts), and weekly streak (+5 pts) climbs the Rentlo Eco Leaderboard.',
  },
];

export default function AboutPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1000px] px-6 py-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ■ About Rentlo
          </div>
          <h1 className="mt-2 text-[42px] font-bold tracking-tight">
            Built for neighborhoods that share smarter.
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[var(--ink-2)]">
            Rentlo is a hyperlocal peer-to-peer rental marketplace engineered to make borrowing and lending everyday gear—cameras, audio systems, power tools, camping kits, and electronics—as smooth as ordering dinner.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {VALUES.map((v) => (
              <Card key={v.title} className="p-6">
                <h2 className="text-[18px] font-bold">{v.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">{v.body}</p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`${appUrl}/register`}>
              <Button size="lg">Join Rentlo Free</Button>
            </a>
            <Link href="/contact">
              <Button size="lg" variant="secondary">Contact Team</Button>
            </Link>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

import Link from 'next/link';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

const DOC_SECTIONS = [
  {
    tag: '01 · AUTH & PROFILES',
    title: 'Email OTP, Google OAuth & Gyroscope Member Pass',
    body: 'Sign in with Email + OTP (plus branded welcome mail) or Google OAuth with automatic provider conflict protection. Every user receives a unique User ID (e.g. SHRI0001) and an interactive Admit-One Member Pass with gyroscope tilt.',
  },
  {
    tag: '02 · HOSTING & DRAFTS',
    title: 'Per-Day / Per-Month Models, Item IDs & Auto-Drafts',
    body: 'Hosts choose Per-Day (2% platform fee) or Per-Month (20% platform fee), set max hosting days, and get deterministic Item IDs (UserID + sequence). Every field auto-saves locally so offline drops never lose work.',
  },
  {
    tag: '03 · QR PASSES',
    title: 'Vice-Versa Handover & Return QR Verification',
    body: 'Confirmed Razorpay bookings generate a Host Handover QR Pass. Scanning it starts the active countdown timer. When returning, the renter displays a Return QR Pass—only after the host scans it does status become COMPLETED and mutual reviews unlock.',
  },
  {
    tag: '04 · RENTLO VAULT',
    title: 'Escrow Settlement, UPI/Bank Withdrawals & 1:1 Gift Cards',
    body: 'Net host earnings (98% on daily rentals, 80% on monthly rentals) credit directly to Rentlo Vault. Withdraw anytime to your saved UPI ID, Bank Account, or redeem 1:1 brand coupons (Amazon, Flipkart, Zomato, BookMyShow).',
  },
  {
    tag: '05 · AI & VIDEO MEET',
    title: 'Gemini Rentlo AI & WebRTC Video Calls',
    body: 'Gemini AI powers handover photo condition verification and natural-language gear recommendations. WebRTC Video Meet includes live audio transcription and automatically posts an AI meeting summary to your chat thread.',
  },
  {
    tag: '06 · PWA & SYNC',
    title: 'Installable Mobile PWA & Live Auto-Sync',
    body: 'Install Rentlo in one tap on Android, iOS, or desktop. Background service workers auto-update the PWA cleanly, while visibility-aware sync keeps listings, rentals, chat, and notifications fresh.',
  },
];

export default function DocsPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1040px] px-6 py-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ■ Platform Documentation
          </div>
          <h1 className="mt-2 text-[42px] font-bold tracking-tight">Rentlo Documentation</h1>
          <p className="mt-2 max-w-2xl text-[16px] text-[var(--ink-2)]">
            Everything you need to know about hosting gear, vice-versa QR handovers, Rentlo Vault payouts, Gemini AI checks, and Eco-Points.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {DOC_SECTIONS.map((sec) => (
              <Card key={sec.tag} className="p-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                  {sec.tag}
                </div>
                <h2 className="mt-2 text-[20px] font-bold">{sec.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">{sec.body}</p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`${appUrl}/register`}>
              <Button size="lg">Open Rentlo App</Button>
            </a>
            <Link href="/how-it-works">
              <Button size="lg" variant="secondary">See Step-by-Step Flow</Button>
            </Link>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

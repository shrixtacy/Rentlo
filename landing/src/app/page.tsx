'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  PRICING_CONFIG,
  SUPPORTED_CURRENCIES,
  formatPlanPrice,
  type SupportedCurrency,
} from '../lib/pricing';
import { Button, Card } from '../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../components/SiteChrome';
import { InstallAppButton } from '../components/InstallAppButton';
import { CloudShader } from '../components/ui/cloud-shader';
import MastheadReveal from '../components/originkit/ui/masthead-reveal';
import { ScrollReveal } from '../components/ui/ScrollReveal';
import { CardDeal, type DealCard } from '../components/ui/card-deal';
import { FeatureBento } from '../components/ui/feature-bento';

const MARQUEE_ITEMS = [
  'Vice-Versa QR Passes',
  '2% Daily · 20% Monthly Fee',
  'Rentlo Vault & 1:1 Gift Cards',
  'Gemini AI Condition Check',
  'Live GPS Hotspots Map',
  'WebRTC Video Meet + AI Summary',
  'Live Chat & Typing Sync',
  'Eco-Points Leaderboard',
  'Installable Mobile PWA',
];

const STICKY_FEATURES = [
  {
    eyebrow: '01 / RENTLO VAULT & RAZORPAY',
    title: '2% daily or 20% monthly — instant Vault payouts',
    body: 'Renters pay via Razorpay Checkout with refundable deposits. Host earnings land directly in Rentlo Vault (98% kept on daily rentals, 80% on monthly) and withdraw to UPI, Bank, or 1:1 Gift Cards.',
    metric: '2% Daily · 20% Monthly · 1:1 Coupons',
  },
  {
    eyebrow: '02 / VICE-VERSA QR PASSES',
    title: 'Dual QR Handover & Return Passes with mutual reviews',
    body: 'Hosts show a Handover QR Pass for the renter to scan and start the live timer. When returning, the renter shows a Return QR Pass for the host to scan—unlocking mutual 5★ reviews.',
    metric: 'Host QR → Timer · Renter QR → Complete',
  },
  {
    eyebrow: '03 / GEMINI RENTLO AI',
    title: 'AI condition scoring & natural-language gear planner',
    body: 'Upload handover photos for instant Gemini AI condition scores, or ask Rentlo AI what you need for a party, shoot, or trek to match real nearby listings.',
    metric: 'Gemini AI · Condition + Gear Match',
  },
  {
    eyebrow: '04 / LIVE GPS HOTSPOTS',
    title: 'Real-time neighborhood map & active rental hotspots',
    body: 'Pin your exact location via GPS or map picker, filter All / Rented / Available items, and spot active rentals happening around your neighborhood.',
    metric: 'Live GPS Map · Radius Hotspots',
  },
  {
    eyebrow: '05 / LIVE CHAT & VIDEO MEET',
    title: 'Instant chat with typing indicators & AI call summaries',
    body: 'Message hosts with real-time typing status, hop on a WebRTC Video Meet with live audio transcription, and save Gemini AI meeting summaries straight into chat.',
    metric: 'Live Sync · Video Meet · AI Summary',
  },
  {
    eyebrow: '06 / ECO-POINTS & PWA',
    title: 'Earn Eco-Points on every share, built as a fast PWA',
    body: 'Get +10 pts on signup, +20 pts per hosted item, +5 pts per rental, and +5 pts for 7-day streaks. Enjoy auto-saved drafts, dark/light mode, and a gyroscope member card.',
    metric: 'Leaderboard · Auto-Drafts · PWA',
  },
];

const STACK_CARDS = [
  {
    step: '01 / RENTER FLOW',
    title: 'Discover nearby gear, verify with AI & scan to start',
    desc: 'Browse the live GPS map, ask Gemini Rentlo AI for gear, inspect condition scores, pay securely via Razorpay, and scan the host’s Handover QR Pass to start your live rental timer.',
    bullets: ['Live GPS Hotspots', 'Razorpay + Deposit Hold', 'QR Handover & Extension Requests'],
    previewTitle: 'rentlo.app/rentals',
    previewLines: ['Audiohead · 00d 23h 59m remaining', 'Return QR Pass: RTN-9F2A1C', 'Extend +1d or Return Item anytime'],
    bg: 'bg-[var(--bg-surface)] text-[var(--ink)]',
  },
  {
    step: '02 / HOST VAULT & CONTROL',
    title: 'Choose Daily (2%) or Monthly (20%) & withdraw to UPI or Bank',
    desc: 'Host items with unique tracking IDs (e.g. SHRI00010001), auto-saved drafts, and instant On-Rent / Off-Rent toggles. Watch earnings hit your interactive Rentlo Vault card.',
    bullets: ['Unique Item IDs', 'Auto-Saved Listing Drafts', 'UPI, Bank & 1:1 Gift Cards'],
    previewTitle: 'rentlo.app/wallet',
    previewLines: ['Vault Balance: ₹4,900 (98% kept)', 'Withdraw: UPI / Bank / Amazon 1:1', '+20 Eco-Points awarded on host'],
    bg: 'bg-[var(--bg-muted)] text-[var(--ink)]',
  },
  {
    step: '03 / TRUST & MUTUAL FEEDBACK',
    title: 'Vice-versa QR verification & mutual 5★ ratings',
    desc: 'No rental completes until the host scans the renter’s Return QR Pass. Only then are deposits settled and both renter and host prompted to rate each other.',
    bullets: ['Return QR Verification', 'Mutual Renter & Host Reviews', 'Gyroscope Member Pass'],
    previewTitle: 'Handover & Return Loop',
    previewLines: ['[✓] Handover QR scanned → Timer live', '[✓] Return QR scanned → Deposit settled', '[✓] Mutual 5★ reviews unlocked'],
    bg: 'bg-[var(--accent)] text-[#1B2200]',
  },
];

const DEAL_PILLARS: { title: string; tag: string; line: string }[] = [
  {
    title: 'Vice-Versa QR',
    tag: '01 · HANDOVER',
    line: 'Host QR starts the timer. Renter Return QR completes the trip & unlocks mutual reviews.',
  },
  {
    title: 'Rentlo Vault',
    tag: '02 · 2% / 20% FEE',
    line: 'Keep 98% on daily rentals or 80% monthly. Cash out via UPI, Bank, or 1:1 gift cards.',
  },
  {
    title: 'Gemini AI',
    tag: '03 · VERIFIED',
    line: 'Instant photo condition scores, smart gear matching, and Video Meet AI summaries.',
  },
  {
    title: 'Live GPS Map',
    tag: '04 · HYPERLOCAL',
    line: 'Spot available gear and active rental hotspots around your neighborhood in real time.',
  },
];

const DEAL_CARDS: DealCard[] = DEAL_PILLARS.map((c) => ({
  label: `${c.title}: ${c.line}`,
  content: (
    <div className="h-full w-full bg-[var(--deal-bg,#FFFFFF)] text-[var(--deal-ink,#111311)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[6cqw]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[3.1cqw] font-bold uppercase tracking-[0.12em] text-[var(--deal-mute,#5B6058)]">
            {c.tag}
          </span>
          <span className="inline-block h-[2.8cqw] w-[2.8cqw] rounded-full bg-[#DBFA52] ring-1 ring-black/15" />
        </div>
        <div>
          <div className="text-[7.5cqw] font-bold leading-none tracking-[-0.03em]">
            {c.title}
          </div>
          <p className="mt-[2.5cqw] max-w-[88%] text-[3.6cqw] leading-[1.35] text-[var(--deal-mute,#5B6058)]">
            {c.line}
          </p>
        </div>
      </div>
    </div>
  ),
}));

const FAQS = [
  {
    q: 'How do Vice-Versa QR Passes work?',
    a: 'After Razorpay checkout, the host shows a Handover QR Pass which the renter scans to start the live rental timer. When returning the item, the renter taps Return Item to display their Return QR Pass—once the host scans it, the rental completes and both parties unlock mutual reviews.',
  },
  {
    q: 'What are Rentlo’s platform fees and Vault payouts?',
    a: 'Joining Rentlo is ₹0. Hosts choose Per-Day (2% platform fee — keep 98%) or Per-Month (20% platform fee — keep 80%). Earnings go straight to your Rentlo Vault wallet, where you can withdraw to UPI, a bank account, or redeem 1:1 gift cards.',
  },
  {
    q: 'How do Eco-Points, Auto-Drafts, and the PWA work?',
    a: 'You earn +10 pts on signup, +20 pts per hosted item, +5 pts per rental, and +5 pts for 7-day active streaks. Listing forms auto-save drafts offline, and you can install Rentlo as a standalone mobile PWA with dark/light mode and a gyroscope member card.',
  },
];

export default function LandingHomePage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');
  const [currency, setCurrency] = useState<SupportedCurrency>('INR');
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className="min-h-screen">
      <MastheadReveal
        text="RENTLO"
        background="#0F3D1E"
        textColor="#D6F26B"
        minTime={2.4}
        font={{
          fontFamily: '"Cabinet Grotesk", system-ui, sans-serif',
          fontWeight: 700,
          letterSpacing: '-0.04em',
        }}
        style={{ position: 'fixed', inset: 0, zIndex: 100 }}
      />
      <SiteHeader />

      <main className="relative z-10 bg-[var(--bg-app)] pb-20 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        {/* 1. Full-Bleed Edge-to-Edge CloudShader wrapping Hero + Marquee */}
        <section className="relative w-full overflow-hidden pt-24 pb-10 sm:pt-28 md:pt-32 md:pb-12">
          <CloudShader
            className="!absolute inset-0 h-full w-full"
            skyTopColor="#3876ba"
            skyBottomColor="#8cbfe8"
            cloudColor="#fbf8f2"
            speed={0.9}
          />
          <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-8 px-4 md:px-8">
            <div className="rounded-[24px] border border-[#0F3D1E]/15 bg-gradient-to-br from-[#D6F26B]/90 via-[#E5F6B5]/90 to-[#D4F0EC]/90 p-6 text-[#1B2200] shadow-[var(--shadow-raised)] backdrop-blur-md md:p-12">
              <div className="grid items-center gap-10 md:grid-cols-[1.25fr_0.75fr]">
                <div>
                  <div className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
                    <span className="inline-block h-2 w-2 bg-[#0F3D1E]" />
                    Peer-to-Peer Rental Marketplace
                  </div>
                  <h1 className="text-[40px] font-bold leading-[1.02] tracking-[-0.03em] text-[#0F3D1E] sm:text-[54px] md:text-[72px]">
                    Rent what you need. Earn from what you own.
                  </h1>
                  <p className="mt-4 max-w-2xl text-[17px] text-[#0F3D1E]/85">
                    Borrow cameras, power tools, camping gear, and electronics from verified
                    neighbors—with escrow-protected payments and instant availability.
                  </p>
                  <div className="mt-8 inline-flex flex-wrap gap-3 rounded-[20px] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-raised)]">
                    <a href={`${appUrl}/register`}>
                      <Button size="lg">Get started</Button>
                    </a>
                    <InstallAppButton appUrl={appUrl} />
                    <Link href="/how-it-works">
                      <Button size="lg" variant="secondary">
                        How it works
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="rounded-[24px] border border-[#0F3D1E]/15 bg-white/85 p-6 backdrop-blur">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#0F3D1E]">
                    Live Rental Engine
                  </div>
                  <div className="mt-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between rounded-[12px] bg-[#0F3D1E] px-4 py-3 font-mono text-[13px] text-[#D6F26B]">
                      <span>Sony A7 IV · 3 Days</span>
                      <span>CONFIRMED</span>
                    </div>
                    <div className="flex items-center justify-between rounded-[12px] bg-[#E9F8B0] px-4 py-3 font-mono text-[13px] text-[#1B2200]">
                      <span>Escrow Deposit · ₹5,000</span>
                      <span>PROTECTED</span>
                    </div>
                    <div className="flex items-center justify-between rounded-[12px] border border-dashed border-[#0F3D1E]/30 px-4 py-3 font-mono text-[13px] text-[#0F3D1E]">
                      <span>DJI Mini 4 Pro · Weekend</span>
                      <span>AVAILABLE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Marquee Strip inside CloudShader */}
            <div className="overflow-hidden rounded-[20px] border border-white/40 bg-white/75 py-4 shadow-sm backdrop-blur-md">
              <div className="animate-marquee">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="mx-6 inline-flex items-center gap-3 font-mono text-[13px] uppercase tracking-wider text-[#0F3D1E]"
                  >
                    <span className="h-2 w-2 rounded-full border border-[#0F3D1E]/25 bg-[#D6F26B]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1440px] flex-col gap-20 px-4 pt-12 md:px-8">

        {/* 3. Deep Sticky Scroll Storytelling */}
        <section className="grid gap-10 md:grid-cols-[0.85fr_1.15fr]">
          <div className="md:sticky md:top-24 md:self-start">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Built for trust &amp; convenience
            </div>
            <h2 className="mt-2 text-[36px] font-bold leading-tight tracking-tight md:text-[48px]">
              Why buy it for one weekend when you can rent it nearby?
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
              Most peer-to-peer rentals happen over messy classifieds with zero protection. Rentlo
              combines verified identities, atomic date locking, and Razorpay escrow so sharing
              high-value gear feels effortless.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/docs">
                <Button variant="secondary">Explore platform docs</Button>
              </Link>
              <Link href="/about">
                <Button variant="ghost">Why Rentlo →</Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {STICKY_FEATURES.map((feat, idx) => (
              <ScrollReveal key={feat.eyebrow} delayMs={(idx % 3) * 80} direction="up">
                <Card className="p-7 transition-transform duration-300 hover:-translate-y-1 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-2)]">
                      {feat.eyebrow}
                    </span>
                    <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 font-mono text-[11px] text-[var(--ink)]">
                      {feat.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[24px] font-semibold">{feat.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{feat.body}</p>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* 4. Deep Scroll Stack Section */}
        <section className="flex flex-col gap-6">
          <div className="text-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Complete Marketplace
            </div>
            <h2 className="mt-2 text-[36px] font-bold tracking-tight md:text-[44px]">
              Three workflows, one trusted platform
            </h2>
          </div>
          <div className="flex flex-col gap-8">
            {STACK_CARDS.map((card, i) => (
              <div
                key={card.step}
                style={{ top: `${84 + i * 24}px` }}
                className={`sticky grid min-h-[320px] items-center gap-8 rounded-[28px] border border-[var(--line)] p-8 shadow-[var(--shadow-raised)] md:grid-cols-[1.2fr_0.8fr] md:p-12 ${card.bg}`}
              >
                <div>
                  <div className="font-mono text-[12px] uppercase opacity-75">{card.step}</div>
                  <h3 className="mt-2 text-[28px] font-bold leading-tight tracking-tight md:text-[34px]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed opacity-85">{card.desc}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {card.bullets.map((b) => (
                      <span
                        key={b}
                        className="rounded-full border border-current/20 px-3 py-1 font-mono text-[11px]"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-[20px] border border-current/15 bg-black/5 p-5 font-mono text-[13px]">
                  <div className="mb-3 text-[11px] uppercase opacity-70">{card.previewTitle}</div>
                  <div className="flex flex-col gap-2">
                    {card.previewLines.map((line) => (
                      <div key={line} className="rounded-[10px] bg-white/75 px-3 py-2 text-[#202328]">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Dark Niche Section */}
        <ScrollReveal direction="scale">
          <section className="rounded-[28px] bg-[var(--bg-inverse)] p-8 text-[#F2F3F0] md:p-12">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#D6F26B]">
              ■ Built for Every Category
            </div>
            <h2 className="mt-2 text-[32px] font-bold tracking-tight md:text-[40px]">
              One marketplace for creators, builders &amp; explorers
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="rounded-[20px] border border-white/10 bg-white/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D6F26B]/40">
                <div className="font-mono text-[12px] text-[#D6F26B]">01 / CREATORS &amp; FILM</div>
                <h3 className="mt-2 text-[20px] font-semibold">Cameras, Lenses &amp; Audio</h3>
                <p className="mt-2 text-[14px] text-[#A3A8AE]">
                  Book cinema bodies, prime lenses, gimbals, and studio mics for your weekend shoot.
                </p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D6F26B]/40">
                <div className="font-mono text-[12px] text-[#D6F26B]">02 / DIY &amp; HOME</div>
                <h3 className="mt-2 text-[20px] font-semibold">Power Tools &amp; Ladders</h3>
                <p className="mt-2 text-[14px] text-[#A3A8AE]">
                  Rent drills, pressure washers, and woodworking tools without cluttering your closet.
                </p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D6F26B]/40">
                <div className="font-mono text-[12px] text-[#D6F26B]">03 / OUTDOOR &amp; EVENTS</div>
                <h3 className="mt-2 text-[20px] font-semibold">Camping &amp; Party Gear</h3>
                <p className="mt-2 text-[14px] text-[#A3A8AE]">
                  Grab 4-person tents, sleeping bags, projectors, and speakers from neighbors nearby.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        </div>

        {/* 5b. 3D Scroll-Dealt Core Pillars */}
        <div className="mt-16">
          <CardDeal cards={DEAL_CARDS} tint="#DBFA52" tintInk="#111311" curl={95}>
            <div className="absolute inset-0 bg-[#0B160C]" />
            <div
              className="absolute inset-x-[-20%] bottom-0 h-[110svh]"
              style={{
                opacity: 'calc(0.1 + var(--form) * 0.9)',
                translate: '0 calc((1 - var(--form)) * 18svh)',
              }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#f3ffc2_0%,#dbfa52_20%,#7fa618_42%,#214417_68%,#0b160c_92%,transparent_98%)]" />
            </div>
            <div
              className="absolute inset-x-0 bottom-0 h-[22svh] bg-[linear-gradient(180deg,rgba(244,244,238,0)_0%,rgba(244,244,238,0.25)_45%,var(--bg-app)_100%)]"
              style={{ opacity: 'clamp(0, (var(--form) - 0.65) * 2.8, 1)' }}
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center text-white">
              <div
                style={{
                  opacity: 'clamp(0, 1 - (var(--p) - 0.01) * 11, 1)',
                  translate: '0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)',
                  filter: 'blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))',
                }}
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#DBFA52]">
                  ■ RENTLO ENGINE
                </div>
                <h2 className="mt-2 text-[clamp(2.2rem,5.5vw,4.2rem)] font-bold leading-[1.03] tracking-[-0.035em]">
                  <span className="block">Four Pillars. Zero Friction.</span>
                  <span className="block text-white/60">Scroll to Deal Them.</span>
                </h2>
              </div>
            </div>
          </CardDeal>
        </div>

        {/* 5c. Interactive Feature Bento */}
        <div className="overflow-hidden">
          <FeatureBento
            eyebrow="Everything built in"
            headline="Less friction. More sharing."
            description="Rentlo Vault, vice-versa QR passes, Gemini AI checks, live GPS hotspots, and real-time chat—all inside one installable PWA."
            accentColor="#DBFA52"
            backgroundColor="#111311"
            surfaceColor="#181B18"
            textColor="#FAFAFA"
            spotlight
          />
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-col gap-20 px-4 pt-16 md:px-8">
        {/* 6. Multi-Currency Pricing Preview */}
        <section id="pricing" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
                ■ Transparent Pricing
              </div>
              <h2 className="mt-2 text-[36px] font-bold tracking-tight">
                {PRICING_CONFIG.headline}
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] p-1">
              {SUPPORTED_CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`rounded-full px-3 py-1 font-mono text-[12px] font-medium cursor-pointer ${
                    currency === c.code
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PRICING_CONFIG.plans.map((plan, idx) => (
              <ScrollReveal key={plan.key} delayMs={idx * 90} direction="up">
                <Card
                  className={`h-full transition-transform duration-300 hover:-translate-y-1 ${
                    plan.popular ? 'border-2 border-[var(--focus)]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[20px] font-bold">{plan.name}</h3>
                    {plan.popular && (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--ink-2)]">{plan.tagline}</p>
                  <div className="mt-4 text-[38px] font-bold tracking-tight">
                    {formatPlanPrice(plan, currency)}
                  </div>
                  <ul className="mt-5 flex flex-col gap-2 text-[14px] text-[var(--ink-2)]">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                  <a href={`${appUrl}/login?mode=register`} className="mt-6 block">
                    <Button className="w-full" variant={plan.popular ? 'primary' : 'secondary'}>
                      Choose {plan.name}
                    </Button>
                  </a>
                </Card>
              </ScrollReveal>
            ))}
          </div>
          <div className="text-center">
            <Link href="/pricing" className="text-[14px] font-medium underline">
              Compare full plan limits &amp; feature matrix →
            </Link>
          </div>
        </section>

        {/* 7. FAQ Accordion */}
        <section id="faq" className="mx-auto w-full max-w-4xl">
          <h2 className="mb-6 text-center text-[32px] font-bold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="flex flex-col gap-3">
            {FAQS.map((f, idx) => (
              <Card key={f.q} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(idx)}
                  className="flex w-full items-center justify-between text-left font-semibold cursor-pointer"
                >
                  <span>{f.q}</span>
                  <span className="font-mono">{openFaq === idx ? '−' : '+'}</span>
                </button>
                {openFaq === idx && (
                  <p className="mt-2 text-[14px] text-[var(--ink-2)]">{f.a}</p>
                )}
              </Card>
            ))}
          </div>
        </section>
        </div>
      </main>

      <InteractiveEnvelopeFooter />
    </div>
  );
}

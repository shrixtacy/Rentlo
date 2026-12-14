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

const MARQUEE_ITEMS = [
  'Cameras & Lenses',
  'Power Tools',
  'Camping & Trekking',
  'Audio & DJ Gear',
  'Drones & Gimbals',
  'Party & Event Gear',
  'Projectors & Screens',
  'Gaming Consoles',
  'Cycling & Outdoor',
];

const STICKY_FEATURES = [
  {
    eyebrow: '01 / ESCROW PAYMENTS',
    title: 'Razorpay-backed deposits & owner payouts',
    body: 'Rental fees and refundable security deposits are held securely until pickup is confirmed. Owners get automated payouts after a clean return, and renters never risk unverified transfers.',
    metric: 'Razorpay Checkout · Automated escrow release',
  },
  {
    eyebrow: '02 / VERIFIED TRUST',
    title: 'Identity-checked renters & local owners',
    body: 'Every member completes profile and contact verification before listing or booking high-value gear. Transparent two-way ratings and verified badges make every handover predictable.',
    metric: 'KYC Verified · Two-way reviews',
  },
  {
    eyebrow: '03 / INSTANT AVAILABILITY',
    title: 'Conflict-free date range locking',
    body: 'Selected rental dates are locked atomically at checkout so two renters can never book the same camera, drill, or tent on overlapping days.',
    metric: 'Atomic date locks · Zero double-bookings',
  },
  {
    eyebrow: '04 / HANDOVER & RETURN',
    title: 'Condition checklists with photo proof',
    body: 'Log item condition at pickup and return with timestamped Cloudinary photos right inside your booking thread—protecting both owners and renters from unfair claims.',
    metric: 'Pickup & return photos · Timestamped',
  },
  {
    eyebrow: '05 / DAMAGE PROTECTION',
    title: 'Refundable security deposit holds',
    body: 'Owners set custom security deposits per item. Once the owner confirms an undamaged return, the deposit is automatically released back to the renter.',
    metric: 'Custom deposits · Fast dispute resolution',
  },
  {
    eyebrow: '06 / LOCAL DISCOVERY',
    title: 'Neighborhood pickup & direct chat',
    body: 'Filter listings by category, daily rate, and distance to find gear minutes away. Coordinate pickup windows and ask questions directly in-app without sharing personal numbers.',
    metric: 'City & radius filters · In-app messaging',
  },
];

const STACK_CARDS = [
  {
    step: '01 / RENTER FLOW',
    title: 'Browse local gear & book in seconds',
    desc: 'Search cameras, tools, camping tents, or party speakers near you, pick your rental dates, review the transparent daily rate and refundable deposit, and pay securely via Razorpay.',
    bullets: ['Instant date availability', 'Transparent deposit breakdown', 'Verified owner profiles'],
    previewTitle: 'rentlo.app/explore/cameras',
    previewLines: ['Sony A7 IV Body · ₹1,400 / day', 'Deposit: ₹5,000 (Refundable)', 'Pickup: Indiranagar · 1.4 km away'],
    bg: 'bg-[var(--bg-surface)] text-[var(--ink)]',
  },
  {
    step: '02 / OWNER DASHBOARD',
    title: 'Manage listings, bookings & payouts in one place',
    desc: 'List idle equipment in under two minutes with Cloudinary photo uploads, set daily or weekend rates, approve incoming requests, and track monthly rental earnings.',
    bullets: ['Availability calendar', 'One-click approve & handover', 'Earnings & payout history'],
    previewTitle: 'rentlo.app/dashboard/listings',
    previewLines: ['Active: DJI Mini 4 Pro (Booked)', 'Pending: Bosch Hammer Drill', 'Payout: ₹6,800 cleared'],
    bg: 'bg-[var(--bg-muted)] text-[var(--ink)]',
  },
  {
    step: '03 / TRUST & SAFETY',
    title: 'Photo-verified handovers & escrow protection',
    desc: 'Every rental includes a structured pickup and return checklist. Both parties confirm item condition in-app before escrow funds and deposits are settled.',
    bullets: ['Pickup photo log', 'Escrow deposit hold', 'Dedicated dispute desk'],
    previewTitle: 'Handover Checklist',
    previewLines: ['[✓] Lens & sensor inspected', '[✓] 2x batteries + charger', '[✓] Escrow deposit locked'],
    bg: 'bg-[var(--accent)] text-[#1B2200]',
  },
];

const FAQS = [
  {
    q: 'How do security deposits work on Rentlo?',
    a: 'Owners set a refundable deposit per listing. The deposit is held securely during your rental period and released automatically once the item is returned in good condition.',
  },
  {
    q: 'What can I list or rent on Rentlo?',
    a: 'Anything from DSLR cameras, lenses, drones, and audio gear to power tools, camping tents, projectors, and event equipment—all from verified people nearby.',
  },
  {
    q: 'How much does it cost to join Rentlo?',
    a: 'Creating an account and browsing or renting items is ₹0. Casual owners can list up to 3 items free, or upgrade to Owner Plus (₹499/mo) and Rental Studio (₹1,499/mo) for lower platform fees and higher limits.',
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

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Sparkles,
  MessageSquare,
  Video,
  QrCode,
  ShieldCheck,
  Wallet,
  Trophy,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

const RENTER_STEPS = [
  {
    num: '01',
    tag: 'DISCOVER',
    icon: MapPin,
    title: 'Explore Live GPS Hotspots or ask Gemini Rentlo AI',
    body: 'Filter All / Rented / Available items right on the interactive neighborhood map, or ask Gemini Rentlo AI in plain English what gear you need for a party, shoot, or trek.',
    pill: 'Live GPS Map + Gemini AI',
  },
  {
    num: '02',
    tag: 'VERIFY & CHAT',
    icon: Video,
    title: 'Inspect AI condition scores, chat live & hop on Video Meet',
    body: 'Message the host with WhatsApp-style live typing indicators, check Gemini AI condition scores, or start a WebRTC Video Meet that saves an AI summary directly into your chat.',
    pill: 'Live Typing + WebRTC AI Summary',
  },
  {
    num: '03',
    tag: 'PAY & SCAN TO START',
    icon: QrCode,
    title: 'Checkout with Razorpay & scan the Host’s Handover QR Pass',
    body: 'Pay the rental rate + refundable security deposit via Razorpay. When you pick up the item, scan the Host’s Handover QR Pass—triggering the live countdown timer and celebration pop-up.',
    pill: 'Razorpay + Handover QR',
  },
  {
    num: '04',
    tag: 'EXTEND OR RETURN',
    icon: RotateCcw,
    title: 'Extend +1d anytime or show your Return QR Pass',
    body: 'Need more time? Send an extension request for host approval. When done, tap Return Item to display your Return QR Pass—once the host scans it, deposits settle and mutual 5★ reviews unlock.',
    pill: 'Vice-Versa QR + Mutual 5★',
  },
];

const HOST_STEPS = [
  {
    num: '01',
    tag: 'HOST WITH AUTO-DRAFTS',
    icon: Sparkles,
    title: 'List gear in 5 steps with offline Auto-Drafts & Unique IDs',
    body: 'Upload photos to Cloudinary, get a Gemini AI condition badge, choose Per-Day (2% fee) or Per-Month (20% fee), and receive a unique Item ID (e.g. SHRI00010001). Drafts auto-save offline.',
    pill: 'Unique Item IDs + Auto-Drafts',
  },
  {
    num: '02',
    tag: 'CONTROL VISIBILITY',
    icon: ShieldCheck,
    title: 'Toggle items Live or Off-Rent anytime from Rentals',
    body: 'Newly hosted items start Off-Rent until you publish them. Rented items automatically hide from public discovery until their return is confirmed, while staying visible on your profile.',
    pill: 'One-Tap On/Off-Rent',
  },
  {
    num: '03',
    tag: 'HANDOVER & RETURN SCAN',
    icon: QrCode,
    title: 'Show Handover QR at pickup & scan Renter’s Return QR',
    body: 'Share your Handover QR Pass when handing over the gear. When the renter returns it, scan their Return QR Pass in-app to complete the rental and rate the renter.',
    pill: 'Vice-Versa QR Verification',
  },
  {
    num: '04',
    tag: 'RENTLO VAULT PAYOUT',
    icon: Wallet,
    title: 'Keep 98% (daily) or 80% (monthly) in Rentlo Vault',
    body: 'Net earnings credit straight to your interactive CardFolder Vault. Withdraw anytime to your saved UPI ID, Bank Account, or redeem 1:1 Gift Cards (Amazon, Flipkart, Zomato, BookMyShow).',
    pill: 'UPI · Bank · 1:1 Coupons',
  },
];

const QR_LIFECYCLE = [
  { state: 'CONFIRMED', actor: 'Razorpay Verified', desc: 'Booking paid & Host Handover QR generated' },
  { state: 'ACTIVE', actor: 'Renter Scans Host QR', desc: 'Live countdown starts + celebration modals' },
  { state: 'RETURN READY', actor: 'Renter Taps Return', desc: 'Renter Return QR highlighted & Host notified' },
  { state: 'COMPLETED', actor: 'Host Scans Return QR', desc: 'Vault settled, item available & mutual 5★ unlocked' },
];

export default function HowItWorksPage() {
  const [track, setTrack] = useState<'renter' | 'host'>('renter');
  const steps = track === 'renter' ? RENTER_STEPS : HOST_STEPS;

  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-20 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1160px] px-4 py-12 md:px-8">
          {/* Hero */}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
                ■ Interactive Workflow
              </div>
              <h1 className="mt-2 text-[40px] font-bold tracking-tight md:text-[50px]">
                How Rentlo works
              </h1>
              <p className="mt-2 text-[16px] text-[var(--ink-2)]">
                Switch between the Renter and Host journeys to see how live GPS discovery, Gemini AI checks, vice-versa QR passes, and Rentlo Vault payouts work together.
              </p>
            </div>

            <div className="flex gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => setTrack('renter')}
                className={`rounded-full px-5 py-2 text-[13px] font-bold cursor-pointer transition-colors ${
                  track === 'renter'
                    ? 'bg-[#111311] text-[#DBFA52]'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Renter Flow
              </button>
              <button
                type="button"
                onClick={() => setTrack('host')}
                className={`rounded-full px-5 py-2 text-[13px] font-bold cursor-pointer transition-colors ${
                  track === 'host'
                    ? 'bg-[#111311] text-[#DBFA52]'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Host Flow
              </button>
            </div>
          </div>

          {/* 4-Step Track */}
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={`${track}-${s.num}`} className="flex flex-col justify-between p-6 md:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-[12px] font-bold text-[var(--focus)]">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111311] text-[#DBFA52]">
                          <Icon size={15} />
                        </span>
                        {s.num} · {s.tag}
                      </span>
                      <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 font-mono text-[10px] font-semibold">
                        {s.pill}
                      </span>
                    </div>
                    <h2 className="mt-4 text-[21px] font-bold leading-snug">{s.title}</h2>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">{s.body}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Vice-Versa QR State Machine Visual */}
          <div className="mt-12 rounded-[24px] border border-white/10 bg-[#111311] p-6 text-white shadow-[var(--shadow-raised)] md:p-8">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#DBFA52]">
              ■ Vice-Versa QR Trust Protocol
            </div>
            <h2 className="mt-2 text-[26px] font-bold tracking-tight md:text-[32px]">
              Both parties scan before funds &amp; reviews unlock
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-4">
              {QR_LIFECYCLE.map((step, i) => (
                <div
                  key={step.state}
                  className="rounded-[18px] border border-white/15 bg-white/5 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#111311]">
                        {step.state}
                      </span>
                      <CheckCircle2 size={15} className="text-[#DBFA52]" />
                    </div>
                    <div className="mt-3 text-[14px] font-bold">{step.actor}</div>
                    <p className="mt-1 text-[12px] text-white/70">{step.desc}</p>
                  </div>
                  <div className="mt-3 font-mono text-[10px] text-white/45">
                    Stage 0{i + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Eco-Points & Extras */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <Card className="p-6">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#DBFA52] text-[#111311]">
                <Trophy size={16} />
              </div>
              <h3 className="mt-3 text-[18px] font-bold">Eco-Points Leaderboard</h3>
              <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                Earn +10 pts on signup, +20 pts per hosted item, +5 pts per rental, and +5 pts for 7-day active streaks.
              </p>
            </Card>
            <Card className="p-6">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111311] text-[#DBFA52]">
                <MessageSquare size={16} />
              </div>
              <h3 className="mt-3 text-[18px] font-bold">Live Chat &amp; Auto-Sync</h3>
              <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                Real-time typing indicators, instant notifications, and smart background sync keep every action up to date without manual refreshes.
              </p>
            </Card>
            <Card className="p-6">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#DBFA52] text-[#111311]">
                <Sparkles size={16} />
              </div>
              <h3 className="mt-3 text-[18px] font-bold">Gyroscope Pass &amp; PWA</h3>
              <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                Install Rentlo in one tap on Android or iOS, switch dark/light themes, and tilt your profile to interact with your holographic Member Pass.
              </p>
            </Card>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`${appUrl}/register`}>
              <Button size="lg">
                Start Renting or Hosting <ArrowRight size={15} />
              </Button>
            </a>
            <Link href="/docs">
              <Button size="lg" variant="secondary">Read Technical Docs</Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="ghost">Try Vault Calculator →</Button>
            </Link>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

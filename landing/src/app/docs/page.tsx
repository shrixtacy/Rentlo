'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Folder,
  FolderOpen,
  BookOpen,
  Layers,
  Cpu,
  ShieldCheck,
  Wallet,
  Sparkles,
  QrCode,
  MapPin,
  ChevronRight,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

type DocTreeNode = {
  title: string;
  badge?: string;
  targetId: string;
  children?: { title: string; targetId: string }[];
};

const DOC_TREE: DocTreeNode[] = [
  {
    title: '1. Platform Overview',
    badge: 'Core',
    targetId: 'overview',
    children: [
      { title: 'Three-App Ecosystem', targetId: 'overview' },
      { title: 'Live Auto-Sync Engine', targetId: 'sync' },
    ],
  },
  {
    title: '2. Identity & Profiles',
    badge: 'Auth',
    targetId: 'auth',
    children: [
      { title: 'Email OTP & Google OAuth', targetId: 'auth' },
      { title: 'Unique User & Item IDs', targetId: 'ids' },
      { title: 'Gyroscope Member Pass', targetId: 'auth' },
    ],
  },
  {
    title: '3. Hosting & Discovery',
    badge: 'Gear',
    targetId: 'hosting',
    children: [
      { title: 'Offline Auto-Drafts', targetId: 'hosting' },
      { title: 'Live GPS Hotspots Map', targetId: 'discovery' },
      { title: 'Gemini Rentlo AI', targetId: 'ai' },
    ],
  },
  {
    title: '4. Rentals & QR Passes',
    badge: 'Trust',
    targetId: 'qr-flow',
    children: [
      { title: 'Vice-Versa Handover & Return', targetId: 'qr-flow' },
      { title: 'Live Chat & Video Meet', targetId: 'chat-video' },
      { title: 'Mutual 5★ Reviews', targetId: 'qr-flow' },
    ],
  },
  {
    title: '5. Rentlo Vault & Points',
    badge: 'Math',
    targetId: 'vault',
    children: [
      { title: '2% Daily / 20% Monthly Fee', targetId: 'vault' },
      { title: 'UPI, Bank & 1:1 Gift Cards', targetId: 'vault' },
      { title: 'Eco-Points Leaderboard', targetId: 'points' },
    ],
  },
  {
    title: '6. Powered By (APIs)',
    badge: 'Stack',
    targetId: 'apis',
  },
];

const EXTERNAL_SERVICES = [
  {
    name: 'Razorpay Standard Checkout',
    desc: 'Powers secure rental & deposit payments with cryptographic signature verification before any booking is confirmed.',
  },
  {
    name: 'Google Gemini AI',
    desc: 'Evaluates handover photos for item condition scores, matches natural-language event prompts to nearby gear, and generates Video Meet summaries in chat.',
  },
  {
    name: 'Cloudinary Media CDN',
    desc: 'Optimizes and delivers gear photos and profile avatars globally with zero database bloat.',
  },
  {
    name: 'MongoDB Atlas & Geospatial Search',
    desc: 'Stores listings, bookings, Vault transactions, and geospatial coordinates for instant neighborhood radius discovery and hotspot pins.',
  },
  {
    name: 'Google OAuth 2.0 & Branded Email OTP',
    desc: 'Provides one-tap Google sign-in alongside 6-digit email OTP verification and welcome emails, with built-in provider conflict protection.',
  },
  {
    name: 'OpenStreetMap, WebRTC & PWA',
    desc: 'Drives the interactive GPS hotspots map, peer-to-peer Video Meet with live speech transcription, and one-tap mobile PWA installation.',
  },
];

function DocTreeBranch({
  node,
  onSelect,
}: {
  node: DocTreeNode;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="mb-1">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          onSelect(node.targetId);
        }}
        className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-muted)] cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          {node.children ? (
            open ? <ChevronDown size={13} /> : <ChevronRight size={13} />
          ) : (
            <BookOpen size={13} className="text-[var(--focus)]" />
          )}
          {node.children &&
            (open ? (
              <FolderOpen size={14} className="shrink-0 text-[var(--focus)]" />
            ) : (
              <Folder size={14} className="shrink-0 text-[var(--focus)]" />
            ))}
          <span className="truncate">{node.title}</span>
        </span>
        {node.badge && (
          <span className="shrink-0 rounded-full bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-2)]">
            {node.badge}
          </span>
        )}
      </button>

      {open && node.children && (
        <div className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-[var(--line)] pl-2.5">
          {node.children.map((child) => (
            <button
              key={child.title}
              type="button"
              onClick={() => onSelect(child.targetId)}
              className="rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[var(--ink-2)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {child.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DocsPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-20 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1320px] px-4 py-10 md:px-8">
          {/* Header */}
          <div className="max-w-3xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Platform Guide &amp; Architecture
            </div>
            <h1 className="mt-2 text-[38px] font-bold tracking-tight md:text-[48px]">
              Rentlo Documentation
            </h1>
            <p className="mt-2 text-[16px] text-[var(--ink-2)]">
              A complete guide to every Rentlo module—how discovery, AI condition verification, vice-versa QR passes, Vault payouts, and Eco-Points work end to end.
            </p>
          </div>

          {/* Dual Section: Left Floating Module Tree + Right Content */}
          <div className="mt-10 grid gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
            {/* Left Floating Box */}
            <aside className="lg:sticky lg:top-24">
              <Card className="border border-[var(--line)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-raised)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                    Documentation Modules
                  </span>
                  <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                    Guide
                  </span>
                </div>
                <div className="mt-3 max-h-[68vh] overflow-y-auto pr-1">
                  {DOC_TREE.map((node) => (
                    <DocTreeBranch key={node.title} node={node} onSelect={scrollTo} />
                  ))}
                </div>
              </Card>
            </aside>

            {/* Right Content Area */}
            <div className="flex flex-col gap-8">
              {/* Overview */}
              <section id="overview" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <Layers size={13} /> 01 · PLATFORM OVERVIEW
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">How the Rentlo Ecosystem Connects</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo is designed as a fast, hyperlocal peer-to-peer rental network split into three dedicated experiences that work seamlessly together:
                  </p>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[18px] bg-[#111311] p-4 text-white">
                      <div className="font-mono text-[11px] text-[#DBFA52]">WEB LANDING</div>
                      <p className="mt-2 text-[13px] text-white/80">
                        Interactive showcase, step-by-step workflow guide, live Vault earnings calculator, and one-tap app onboarding.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">MOBILE &amp; WEB PWA</div>
                      <p className="mt-2 text-[13px] text-[var(--ink-2)]">
                        Installable in one tap on Android, iOS, or desktop with dark/light theme support, offline auto-drafts, and a gyroscope Member Pass.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">REAL-TIME ENGINE</div>
                      <p className="mt-2 text-[13px] text-[var(--ink-2)]">
                        Powers Razorpay checkout, dual QR pass verification, live GPS hotspots, Gemini AI checks, and instant notifications.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Auth & IDs */}
              <section id="auth" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <ShieldCheck size={13} /> 02 · IDENTITY, PASSES &amp; IDS
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Authentication, Member Pass &amp; Item Tracking</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Email OTP &amp; Google OAuth Protection</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Users can register via Email + 6-digit OTP (receiving a themed welcome email) or one-tap Google Sign-In. Built-in provider conflict protection prevents duplicate accounts across sign-in methods.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Gyroscope Admit-One Member Pass</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Every profile features an interactive holographic Member Ticket showing your avatar, verified address, Eco-Points, and star rating—tilting dynamically with your phone’s gyroscope.
                      </p>
                    </div>
                  </div>
                  <div id="ids" className="mt-4 rounded-[16px] bg-[var(--bg-muted)] p-4 scroll-mt-24">
                    <h3 className="text-[16px] font-bold">Deterministic User &amp; Item ID Logic</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      Every member receives a unique User ID (e.g. <strong>SHRI0001</strong> from the first 4 letters of their name + sequence). Every hosted item automatically inherits a unique Item ID (e.g. <strong>SHRI00010001</strong>, <strong>SHRI00010002</strong>), making it effortless to manage multiple items of the same category or model.
                    </p>
                  </div>
                </Card>
              </section>

              {/* Hosting, Map & AI */}
              <section id="hosting" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <MapPin size={13} /> 03 · HOSTING, GPS MAP &amp; GEMINI AI
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Smart Listing, Discovery &amp; AI Assistance</h2>
                  <div className="mt-5 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Offline Auto-Drafts &amp; Visibility Control</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        While hosting an item, every input and uploaded photo is auto-saved locally so losing internet or closing the app never erases your draft. Newly hosted items default to Off-Rent until you toggle them Live on the Rentals page, and active rentals hide from public search until returned.
                      </p>
                    </div>
                    <div id="discovery" className="rounded-[16px] border border-[var(--line)] p-4 scroll-mt-24">
                      <h3 className="text-[16px] font-bold">Live GPS Hotspots Map</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Set your exact pickup spot via GPS or interactive map pin. Renters can filter the neighborhood map by <strong>All</strong>, <strong>Available</strong>, or <strong>Rented</strong> to spot active gear rentals happening nearby in real time.
                      </p>
                    </div>
                    <div id="ai" className="rounded-[16px] border border-[var(--line)] p-4 scroll-mt-24">
                      <h3 className="text-[16px] font-bold">Gemini Rentlo AI (Condition + Gear Planner)</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Gemini AI inspects handover photos to generate transparent condition scores before payment, and answers natural-language planning prompts (like party setups or weekend shoots) by matching real nearby listings.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* QR Passes & Chat/Video */}
              <section id="qr-flow" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <QrCode size={13} /> 04 · VICE-VERSA QR PASSES &amp; COMMUNICATION
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Two-Way QR Verification, Live Chat &amp; Video Meet</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                      <h3 className="text-[16px] font-bold">Pickup: Host QR → Renter Scans</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        After Razorpay checkout, the host receives a Handover QR Pass. When the renter scans it at pickup, the live rental countdown timer starts and celebratory modals notify both parties.
                      </p>
                    </div>
                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                      <h3 className="text-[16px] font-bold">Return: Renter QR → Host Scans</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        When returning, the renter taps <strong>Return Item</strong> to display their Return QR Pass. Only after the host scans it does the rental complete, settling deposits and unlocking mutual 5★ reviews.
                      </p>
                    </div>
                  </div>
                  <div id="chat-video" className="mt-4 rounded-[16px] border border-[var(--line)] p-4 scroll-mt-24">
                    <h3 className="text-[16px] font-bold">Live Chat Typing Sync &amp; WebRTC Video Meet</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      In-app chat features real-time WhatsApp-style typing indicators and automatic message syncing without manual refreshes. Need a live gear check? Start a WebRTC Video Meet with live audio transcription and automatic Gemini AI meeting summaries saved directly in chat.
                    </p>
                  </div>
                </Card>
              </section>

              {/* Vault & Eco-Points */}
              <section id="vault" className="scroll-mt-24">
                <Card className="bg-[#111311] p-6 text-white md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#DBFA52]">
                    <Wallet size={13} /> 05 · RENTLO VAULT &amp; ECO-POINTS
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Commission Logic, Payouts &amp; Points</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[16px] font-bold text-[#DBFA52]">Rentlo Vault &amp; Commission Math</h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] text-white/80">
                        <li>• <strong>Per-Day Hosting:</strong> 2% platform fee → Host keeps <strong>98%</strong> in Vault.</li>
                        <li>• <strong>Per-Month Hosting:</strong> 20% platform fee → Host keeps <strong>80%</strong> in Vault.</li>
                        <li>• <strong>Withdrawals:</strong> Transfer to saved UPI ID, Bank Account, or redeem <strong>1:1 Gift Cards</strong> (e.g. ₹200 Vault = ₹200 Amazon/Flipkart/Zomato/BookMyShow coupon).</li>
                      </ul>
                    </div>
                    <div id="points" className="rounded-[18px] border border-white/15 bg-white/5 p-5 scroll-mt-24">
                      <h3 className="text-[16px] font-bold text-[#DBFA52]">Eco-Points Leaderboard Rewards</h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] text-white/80">
                        <li>• <strong>+10 pts:</strong> New user registration bonus</li>
                        <li>• <strong>+20 pts:</strong> Hosting a new item (plus +20 pts per completed handover)</li>
                        <li>• <strong>+5 pts:</strong> Renting an item &amp; completing QR handover</li>
                        <li>• <strong>+5 pts:</strong> 7-day active login streak</li>
                      </ul>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Sync & Powered By */}
              <section id="sync" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <Sparkles size={13} /> 06 · SMART LIVE SYNC &amp; EXTERNAL SERVICES
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Instant Updates Without Overloading Servers</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo syncs automatically when you switch back to the app, regain connectivity, or view active screens—using smart in-flight locks, burst cooldowns, zero background-tab polling, and lean database reads so everything stays fast and responsive.
                  </p>
                  <div id="apis" className="mt-6 grid gap-4 md:grid-cols-2 scroll-mt-24">
                    {EXTERNAL_SERVICES.map((svc) => (
                      <div key={svc.name} className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                        <h3 className="text-[15px] font-bold">{svc.name}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{svc.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={`${appUrl}/register`}>
                      <Button size="lg">
                        Open Rentlo App <ArrowRight size={15} />
                      </Button>
                    </a>
                    <Link href="/pricing">
                      <Button size="lg" variant="secondary">Try Vault Earnings Calculator</Button>
                    </Link>
                  </div>
                </Card>
              </section>
            </div>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

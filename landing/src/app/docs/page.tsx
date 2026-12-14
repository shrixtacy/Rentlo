'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Folder,
  FolderOpen,
  BookOpen,
  Layers,
  ShieldCheck,
  Wallet,
  Sparkles,
  QrCode,
  MapPin,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

type SectionId = 'overview' | 'identity' | 'hosting' | 'rentals' | 'vault' | 'stack';

type DocTreeNode = {
  id: SectionId;
  title: string;
  badge: string;
  children: { label: string; highlight?: string }[];
};

const DOC_TREE: DocTreeNode[] = [
  {
    id: 'overview',
    title: '1. Platform Overview',
    badge: 'Core',
    children: [
      { label: 'Three-App Ecosystem' },
      { label: 'Mobile PWA & Auto-Updates' },
      { label: 'Dark / Light OS Theme' },
      { label: 'Smart Live Sync Engine' },
    ],
  },
  {
    id: 'identity',
    title: '2. Identity & Profiles',
    badge: 'Auth',
    children: [
      { label: 'Email OTP & Welcome Mail' },
      { label: 'Google OAuth Conflict Guard' },
      { label: 'Unique User & Item IDs' },
      { label: 'Gyroscope Member Pass' },
      { label: 'Public vs Private Profile Data' },
    ],
  },
  {
    id: 'hosting',
    title: '3. Hosting, GPS Map & AI',
    badge: 'Gear',
    children: [
      { label: '5-Step Hosting & Auto-Drafts' },
      { label: 'On/Off-Rent Visibility Control' },
      { label: 'Live GPS Hotspots Map' },
      { label: 'Gemini AI Condition & Planner' },
    ],
  },
  {
    id: 'rentals',
    title: '4. Rentals, QR Passes & Chat',
    badge: 'Trust',
    children: [
      { label: 'Razorpay Escrow Checkout' },
      { label: 'Vice-Versa Handover & Return QR' },
      { label: 'Live Timer & Extension Requests' },
      { label: 'Live Chat Typing & Video Meet' },
      { label: 'Mutual 5★ Reviews' },
    ],
  },
  {
    id: 'vault',
    title: '5. Rentlo Vault & Eco-Points',
    badge: 'Math',
    children: [
      { label: '2% Daily / 20% Monthly Fee' },
      { label: 'UPI, Bank & 1:1 Gift Cards' },
      { label: 'Eco-Points Leaderboard Logic' },
    ],
  },
  {
    id: 'stack',
    title: '6. Powered By (APIs & Safety)',
    badge: 'APIs',
    children: [
      { label: 'External Services & APIs' },
      { label: 'Escrow & Dispute Safeguards' },
    ],
  },
];

const EXTERNAL_SERVICES = [
  {
    name: 'Razorpay Standard Checkout',
    desc: 'Handles rental and security deposit payments with cryptographic signature verification before any booking becomes confirmed.',
  },
  {
    name: 'Google Gemini AI',
    desc: 'Scores handover photos for item condition, matches natural-language event prompts to nearby listings, and summarizes Video Meet transcripts into chat.',
  },
  {
    name: 'Cloudinary Media CDN',
    desc: 'Optimizes and delivers listing photos and profile avatars globally so binary files never slow down the database.',
  },
  {
    name: 'MongoDB Atlas & Geospatial Search',
    desc: 'Stores users, listings, bookings, Vault ledgers, and geospatial coordinates for instant neighborhood radius search and hotspot pins.',
  },
  {
    name: 'Google OAuth 2.0 & Branded Email OTP',
    desc: 'Supports one-tap Google Sign-In and 6-digit email OTP with themed welcome emails, protected against cross-provider conflicts.',
  },
  {
    name: 'OpenStreetMap / Leaflet & WebRTC',
    desc: 'Powers the interactive GPS hotspots map alongside peer-to-peer WebRTC Video Meet with live speech transcription.',
  },
];

const SECTION_ORDER: SectionId[] = ['overview', 'identity', 'hosting', 'rentals', 'vault', 'stack'];

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');

  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  const currentIdx = SECTION_ORDER.indexOf(activeSection);
  const prevSection = currentIdx > 0 ? SECTION_ORDER[currentIdx - 1] : null;
  const nextSection = currentIdx < SECTION_ORDER.length - 1 ? SECTION_ORDER[currentIdx + 1] : null;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-20 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1320px] px-4 py-10 md:px-8">
          <div className="max-w-3xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Interactive Platform Documentation
            </div>
            <h1 className="mt-2 text-[38px] font-bold tracking-tight md:text-[48px]">
              Rentlo Documentation
            </h1>
            <p className="mt-2 text-[16px] text-[var(--ink-2)]">
              Select any module folder on the left to load its full guide, workflows, and underlying logic—one focused section at a time.
            </p>
          </div>

          {/* Dual Section: Left Floating Module Tree + Right Single-Section Content */}
          <div className="mt-10 grid gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
            {/* Left Floating Box */}
            <aside className="lg:sticky lg:top-24">
              <Card className="border border-[var(--line)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-raised)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                    Documentation Modules
                  </span>
                  <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                    6 Sections
                  </span>
                </div>

                <div className="mt-3 flex flex-col gap-1">
                  {DOC_TREE.map((node) => {
                    const isOpen = activeSection === node.id;
                    return (
                      <div key={node.id} className="mb-0.5">
                        <button
                          type="button"
                          onClick={() => setActiveSection(node.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                            isOpen
                              ? 'bg-[#111311] text-[#DBFA52]'
                              : 'text-[var(--ink)] hover:bg-[var(--bg-muted)]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                            {isOpen ? (
                              <FolderOpen size={14} className="shrink-0 text-[#DBFA52]" />
                            ) : (
                              <Folder size={14} className="shrink-0 text-[var(--focus)]" />
                            )}
                            <span className="truncate">{node.title}</span>
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                              isOpen
                                ? 'bg-[#DBFA52] text-[#111311]'
                                : 'bg-[var(--bg-muted)] text-[var(--ink-2)]'
                            }`}
                          >
                            {node.badge}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="ml-5 mt-1 flex flex-col gap-0.5 border-l border-[var(--line)] pl-2.5">
                            {node.children.map((child) => (
                              <div
                                key={child.label}
                                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] text-[var(--ink-2)]"
                              >
                                <BookOpen size={11} className="shrink-0 text-[var(--focus)]" />
                                <span>{child.label}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </aside>

            {/* Right Single-Section Content Panel */}
            <div className="flex flex-col gap-6">
              {activeSection === 'overview' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <Layers size={13} /> 01 · PLATFORM OVERVIEW
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">How the Rentlo Ecosystem Connects</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo is a hyperlocal peer-to-peer rental marketplace engineered for speed, trust, and mobile convenience. Everything runs across three coordinated services:
                  </p>

                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[18px] bg-[#111311] p-4 text-white">
                      <div className="font-mono text-[11px] text-[#DBFA52]">WEB LANDING</div>
                      <p className="mt-2 text-[13px] text-white/80">
                        Interactive showcase, dual-track workflow guide, Vault earnings calculator, and one-tap app onboarding.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">INSTALLABLE PWA</div>
                      <p className="mt-2 text-[13px] text-[var(--ink-2)]">
                        Installs directly on Android, iOS, or desktop with silent Workbox auto-updates when new versions ship.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">LIVE SYNC ENGINE</div>
                      <p className="mt-2 text-[13px] text-[var(--ink-2)]">
                        Keeps listings, active timers, chat messages, and notifications fresh on focus, reconnect, and visible-tab sync without overloading servers.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Adaptive Dark &amp; Light Theme</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Automatically matches your phone or desktop OS theme on first launch, and lets you switch anytime from your Profile—turning dark panels into lemon-green accents (`#DBFA52`) and crisp high-contrast surfaces.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">First-Time Guided Tutorial</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        New members get a step-by-step spotlight walkthrough pointing out Host Item, Scan QR, Leaderboard, and Map filters—with a one-tap skip button at any step.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'identity' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <ShieldCheck size={13} /> 02 · IDENTITY, PASSES &amp; IDS
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Authentication, Member Pass &amp; Item Tracking</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Email OTP + Welcome Mail</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Sign up or sign in with a 6-digit OTP sent straight to your inbox in Rentlo’s themed template. First-time users also receive a branded welcome email upon onboarding.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Google OAuth Conflict Guard</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        If an account was registered with Google, Email+OTP login politely prompts you to continue with Google—and vice versa—preventing duplicate accounts or locked profiles.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Gyroscope Admit-One Member Pass</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Your Profile displays a holographic Member Ticket with your photo, email, address, Eco-Points, and star rating. It responds dynamically to your phone’s gyroscope tilt as soon as you open the page.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Public vs Private Profile Privacy</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Neighbors can view your public profile, bio, neighborhood address, ratings, and hosted gear (both Live and Off-Rent), while your Vault balance, UPI ID, bank details, and transactions remain strictly private.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-[16px] bg-[var(--bg-muted)] p-4">
                    <h3 className="text-[16px] font-bold">Deterministic User &amp; Item ID Logic</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      Every user receives a unique User ID (e.g. <strong>SHRI0001</strong> from the first 4 letters of their name + sequence). Every hosted item automatically gets a unique Item ID (e.g. <strong>SHRI00010001</strong>, <strong>SHRI00010002</strong>), making it easy to distinguish identical items (like two JBL headphones) by timer and availability.
                    </p>
                  </div>
                </Card>
              )}

              {activeSection === 'hosting' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <MapPin size={13} /> 03 · HOSTING, GPS MAP &amp; GEMINI AI
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Smart Listing, Discovery &amp; AI Assistance</h2>
                  <div className="mt-5 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">5-Step Hosting &amp; Offline Auto-Drafts</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Choose Per-Day (2% fee) or Per-Month (20% fee), set your max hosting duration, and upload Cloudinary photos. Every field auto-saves locally so losing network or switching apps never loses your progress.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">On-Rent / Off-Rent Visibility Control</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Newly hosted items default to Off-Rent until you toggle them Live on the Rentals page. Once booked and handed over, items automatically hide from public discovery until their return is scanned.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Live GPS Hotspots Map</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Set your exact location via GPS or interactive map pin during setup or from Profile. Filter the neighborhood map by <strong>All</strong>, <strong>Available</strong>, or <strong>Rented</strong> to spot active rentals around you.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Gemini Rentlo AI (Condition + Gear Planner)</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Gemini AI inspects handover photos to generate condition scores before checkout, and answers natural-language prompts (e.g. &ldquo;headphones for a silent party&rdquo;) by matching real available listings nearby.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'rentals' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <QrCode size={13} /> 04 · VICE-VERSA QR PASSES, CHAT &amp; VIDEO
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Two-Way QR Verification, Live Chat &amp; Video Meet</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                      <h3 className="text-[16px] font-bold">Pickup: Host QR → Renter Scans</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        After Razorpay payment, the host displays a Handover QR Pass. Scanning it starts the live countdown timer and triggers celebratory pop-ups for both Renter and Host.
                      </p>
                    </div>
                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                      <h3 className="text-[16px] font-bold">Return: Renter QR → Host Scans</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Tap <strong>Return Item</strong> anytime to display your Return QR Pass. Only after the host scans it does the rental complete, settling deposits and unlocking mutual 5★ reviews.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Rental Extensions</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Need extra days? Renters can request an extension directly from the active timer card. If the host approves, the return deadline updates automatically.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">Live Chat Typing &amp; Video Meet</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Real-time chat includes WhatsApp-style typing indicators and WebRTC Video Meet with live speech transcription that saves a Gemini AI summary straight into chat.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'vault' && (
                <div className="rounded-[24px] border border-white/10 bg-[#111311] p-6 text-white shadow-[var(--shadow-raised)] md:p-8">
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
                        <li>• <strong>1:1 Gift Cards &amp; Payouts:</strong> Withdraw to saved UPI ID, Bank Account, or redeem 1:1 coupons (e.g. ₹200 Vault = ₹200 Amazon, Flipkart, Zomato, or BookMyShow gift card).</li>
                      </ul>
                    </div>
                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[16px] font-bold text-[#DBFA52]">Eco-Points Leaderboard Rewards</h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] text-white/80">
                        <li>• <strong>+10 pts:</strong> New user registration bonus</li>
                        <li>• <strong>+20 pts:</strong> Hosting a new item (plus +20 pts per completed handover)</li>
                        <li>• <strong>+5 pts:</strong> Renting an item &amp; completing QR handover</li>
                        <li>• <strong>+5 pts:</strong> 7-day active login streak</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'stack' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <Sparkles size={13} /> 06 · POWERED BY (APIS &amp; SAFEGUARDS)
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">External Services, Payments &amp; Safety</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo combines industry-standard payment, AI, mapping, and media services with strict privacy and database load safeguards:
                  </p>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {EXTERNAL_SERVICES.map((svc) => (
                      <div key={svc.name} className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                        <h3 className="text-[15px] font-bold">{svc.name}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{svc.desc}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Section Prev / Next Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex gap-2">
                  {prevSection && (
                    <Button
                      variant="secondary"
                      onClick={() => setActiveSection(prevSection)}
                    >
                      <ArrowLeft size={14} /> Previous Section
                    </Button>
                  )}
                  {nextSection && (
                    <Button onClick={() => setActiveSection(nextSection)}>
                      Next Section <ArrowRight size={14} />
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <a href={`${appUrl}/register`}>
                    <Button variant="secondary">Open Rentlo App</Button>
                  </a>
                  <Link href="/pricing">
                    <Button variant="ghost">Vault Calculator →</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

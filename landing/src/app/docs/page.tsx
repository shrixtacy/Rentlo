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
  children: { label: string }[];
};

const DOC_TREE: DocTreeNode[] = [
  {
    id: 'overview',
    title: '1. Platform Overview',
    badge: 'Core',
    children: [
      { label: 'Three-Service Ecosystem' },
      { label: 'Mobile PWA & Auto-Updates' },
      { label: 'Adaptive Dark / Light Theme' },
      { label: 'Smart Live Sync Engine' },
      { label: 'First-Time Guided Tutorial' },
    ],
  },
  {
    id: 'identity',
    title: '2. Identity & Profiles',
    badge: 'Auth',
    children: [
      { label: 'Email OTP & Welcome Mail' },
      { label: 'Google OAuth Conflict Guard' },
      { label: 'User ID & Item ID Math' },
      { label: 'Gyroscope Member Pass' },
      { label: 'Public vs Private Privacy' },
    ],
  },
  {
    id: 'hosting',
    title: '3. Hosting, GPS Map & AI',
    badge: 'Gear',
    children: [
      { label: '5-Step Hosting & Auto-Drafts' },
      { label: 'On-Rent / Off-Rent Control' },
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
      { label: 'Vice-Versa QR State Machine' },
      { label: 'Extensions & Early Return' },
      { label: 'Live Chat Typing & Video Meet' },
      { label: 'Celebrations & Mutual 5★' },
    ],
  },
  {
    id: 'vault',
    title: '5. Rentlo Vault & Eco-Points',
    badge: 'Math',
    children: [
      { label: '2% Daily / 20% Monthly Fee' },
      { label: 'Worked Earning Examples' },
      { label: 'UPI, Bank & 1:1 Gift Cards' },
      { label: 'Eco-Points Leaderboard Rules' },
    ],
  },
  {
    id: 'stack',
    title: '6. Powered By (APIs & Safety)',
    badge: 'APIs',
    children: [
      { label: 'Payment, AI & Media APIs' },
      { label: 'Geo, Auth & Real-Time Stack' },
      { label: 'Security & Load Safeguards' },
    ],
  },
];

const EXTERNAL_SERVICES = [
  {
    name: 'Razorpay Standard Checkout',
    desc: 'Creates order intents before checkout and verifies every completed payment via HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET) on the server before marking any booking CONFIRMED.',
  },
  {
    name: 'Google Gemini AI',
    desc: 'Evaluates handover/return gear photos to generate condition scores and inspection notes, matches natural-language event prompts to real nearby listings, and summarizes WebRTC Video Meet transcripts into chat.',
  },
  {
    name: 'Cloudinary Media CDN',
    desc: 'Handles multipart uploads for item galleries and user avatars, delivering compressed, responsive images globally via CDN URLs without storing heavy binary blobs in MongoDB.',
  },
  {
    name: 'MongoDB Atlas & Geospatial 2dsphere',
    desc: 'Stores user profiles, listings, bookings, conversations, notifications, and Vault ledgers. Uses 2dsphere geospatial indexes to power neighborhood radius discovery and live rental hotspots.',
  },
  {
    name: 'Google OAuth 2.0 & Nodemailer SMTP',
    desc: 'Provides one-tap Google Sign-In alongside 6-digit Email OTP verification and themed HTML welcome emails, backed by cross-provider conflict detection.',
  },
  {
    name: 'OpenStreetMap, Leaflet, WebRTC & Workbox PWA',
    desc: 'Drives the interactive GPS map & hotspot pins, peer-to-peer WebRTC Video Meet with live speech-to-text, and silent background PWA updates.',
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
              ■ Comprehensive Platform Documentation
            </div>
            <h1 className="mt-2 text-[38px] font-bold tracking-tight md:text-[48px]">
              Rentlo Documentation
            </h1>
            <p className="mt-2 text-[16px] text-[var(--ink-2)]">
              Select any module folder on the left to read its complete specification, user flows, edge-case rules, and financial math—one focused section at a time.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
            {/* Left Floating Module Tree */}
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
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo is built as a hyperlocal peer-to-peer rental network where neighbors borrow and lend everyday gear—headphones, cameras, drones, power tools, party speakers, and camping kits—without messy classifieds, unverified cash transfers, or double-booked dates.
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[18px] bg-[#111311] p-5 text-white">
                      <div className="font-mono text-[11px] text-[#DBFA52]">1. WEB LANDING</div>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                        Public marketing experience featuring interactive scroll-dealt pillars, a live Vault earnings calculator, step-by-step Renter/Host workflows, and one-tap onboarding into the app.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-5">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">2. INSTALLABLE PWA</div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Mobile-first application installable in one click on Android, iOS, and desktop. Runs smoothly without browser scrollbars, saves offline drafts, and auto-updates silently in the background.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-5">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">3. REAL-TIME ENGINE</div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Handles Razorpay order verification, vice-versa QR pass transitions, live GPS hotspots, Gemini AI condition scoring, notifications, and Vault payout settlements.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Mobile PWA &amp; Silent Auto-Updates</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        When installed as a Progressive Web App, Rentlo caches static shell assets for near-instant startup and listens for Service Worker <code>controllerchange</code> events. Whenever a new release is deployed, an already-open PWA refreshes cleanly on the spot so users never get stuck on stale UI or outdated API contracts.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Adaptive Dark &amp; Light OS Theme</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        On first launch, Rentlo automatically inspects your device’s system preference (<code>prefers-color-scheme</code>). Devices in dark mode open in Rentlo Dark Mode (deep `#111311` surfaces with `#DBFA52` lemon-green accents); devices in light mode open in Rentlo Light Mode (`#F4F4EE` warm cream + crisp black/lemon highlights). Users can switch themes anytime directly from their Profile page.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Smart Live Sync Engine</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Instead of forcing manual page reloads after hosting an item, completing a scan, or receiving a message, Rentlo runs a visibility-aware sync engine. Data refreshes immediately when you switch back to the app, regain network connectivity, or focus a window—using in-flight request locks and a 2-second burst cooldown so backgrounded tabs generate zero database load.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">First-Time Guided Spotlight Tutorial</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        First-time users are greeted by an interactive multi-step spotlight tutorial on the Home screen. Each key control—Host Item, Scan QR, Leaderboard, and Live Map—is highlighted clearly while the rest of the screen dims, paired with high-contrast callouts that work in both light and dark modes and a Skip option available at every step.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'identity' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <ShieldCheck size={13} /> 02 · IDENTITY, PROFILES &amp; IDS
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Authentication, Member Pass &amp; Item Tracking</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    Trust in peer-to-peer rentals starts with clean identity, zero account collisions, and clear tracking of every user and every physical item on the platform.
                  </p>

                  <div className="mt-6 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Email OTP Flow &amp; Branded Welcome Emails</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Users can register or sign in using their email address and a 6-digit One-Time Password (OTP) delivered via Nodemailer SMTP in Rentlo’s custom dark-and-lemon HTML design. Upon first-time verification, Rentlo also dispatches a dedicated Welcome Email introducing Eco-Points, QR handovers, and Rentlo Vault.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Google OAuth 2.0 &amp; Cross-Provider Conflict Guard</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        One-tap Google Sign-In lets users onboard in seconds with their Google avatar pre-filled. To prevent duplicate accounts or confusion, Rentlo enforces strict provider isolation: if an email was registered via Google, attempting an Email+OTP login prompts the user to sign in with Google—and if an account was created manually via Email+OTP, attempting Google Sign-In directs them back to Email+OTP.
                      </p>
                    </div>

                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-5">
                      <h3 className="text-[17px] font-bold">Deterministic User ID &amp; Item ID Algorithm</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        When a user joins, Rentlo generates a readable <strong>User ID</strong> from the first four alphabetic characters of their name plus a zero-padded global sequence (e.g. <strong>SHRI0001</strong>). Each item that user hosts increments their personal item counter and receives a composite <strong>Item ID</strong> (e.g. <strong>SHRI00010001</strong>, <strong>SHRI00010002</strong>).
                      </p>
                      <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        <strong>Why this matters:</strong> If a host lists two identical JBL headphones, they can immediately tell which unit’s rental timer is expiring, which one is Off-Rent, and which one needs to be put back Live.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Gyroscope Admit-One Member Pass</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Every profile—both your own and any neighbor’s public profile—displays a holographic ticket-style Member Pass featuring the user’s photo, email, full name, neighborhood address, Eco-Points, and star rating. On mobile devices, the pass activates automatically on mount and tilts opposite your phone’s physical roll/pitch via the DeviceOrientation gyroscope with a subtle specular sheen.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Public Profile vs Confidential Financial Boundary</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Visiting another user’s profile lets you inspect their Member Pass, bio, neighborhood address, star rating, and hosted inventory (including both currently available items and items currently rented out or Off-Rent). Sensitive fields—Vault balance, UPI IDs, bank account details, gift card codes, and withdrawal history—are never included in public profile APIs.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'hosting' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <MapPin size={13} /> 03 · HOSTING, GPS MAP &amp; GEMINI AI
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Smart Listing, Discovery &amp; AI Assistance</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    Hosting gear on Rentlo is designed to be resilient on unstable mobile networks while giving renters accurate neighborhood visibility and AI-assisted condition confidence.
                  </p>

                  <div className="mt-6 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">5-Step Hosting Wizard &amp; Offline Auto-Drafts</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Hosts move through five focused steps: (1) Title, category &amp; specs, (2) Cloudinary multi-photo upload, (3) Gemini AI condition check, (4) Pricing model (Per-Day at 2% fee or Per-Month at 20% fee) + custom hosting duration in days, and (5) Exact pickup pin on the map. Every keystroke and uploaded image URL is continuously saved to a local draft—so even if your phone loses signal or you switch apps mid-form, your draft restores intact when you return.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">On-Rent / Off-Rent Visibility Lifecycle</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Newly created listings default to <strong>Off-Rent</strong> so hosts can verify details before going live. From the <strong>Hosted</strong> tab on the Rentals page, hosts toggle any item between <strong>Live for Rent</strong> and <strong>Off-Rent</strong> in one tap. Once a renter scans the handover QR pass, the item automatically moves to <strong>Rented Out</strong> and disappears from public Home/Explore feeds until its return is scanned—and hosts never see their own items in their personal rental feed.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Live GPS Hotspots Map</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        During registration, Profile setup, or directly on the Home map, users can auto-detect their GPS coordinates or drag/tap a map pin like Swiggy/Zomato. The Home map displays a &ldquo;You&rdquo; marker with an accuracy ring alongside available listings and active rental hotspots nearby, with quick <strong>All</strong>, <strong>Rented</strong>, and <strong>Available</strong> filters and a mobile pan-lock toggle to prevent accidental scroll hijacking.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">Gemini Rentlo AI (Condition Scoring + Gear Planner)</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        <strong>Condition Verification:</strong> Renters and hosts can run Gemini AI on item photos and inspection notes to receive an objective condition percentage and summary before checkout.
                        <br />
                        <strong>Gear Planner:</strong> From the Home or Explore bar, tapping <strong>Rentlo AI</strong> opens a modal where users describe an event or project in plain English (e.g. &ldquo;hosting a silent party, need headphones&rdquo;) and Gemini matches real available listings and hosts nearby. If Gemini API quota is exhausted, the UI surfaces a clear limit notice instead of failing silently.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'rentals' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <QrCode size={13} /> 04 · RENTALS, QR PASSES, CHAT &amp; VIDEO
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">Two-Way QR Verification, Live Chat &amp; Video Meet</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    Every Rentlo booking follows a strict, verifiable physical-to-digital lifecycle so neither the host nor the renter has to rely on guesswork.
                  </p>

                  <div className="mt-6 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">1. Razorpay Checkout &amp; Deposit Protection</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        Renters pick their rental dates and pay the rental fee + refundable security deposit through Razorpay Standard Checkout. The backend verifies the Razorpay HMAC-SHA256 signature before confirming the booking, locking the dates, notifying the host, and issuing the Handover QR Pass.
                      </p>
                    </div>

                    <div className="rounded-[16px] bg-[var(--bg-muted)] p-5">
                      <h3 className="text-[17px] font-bold">2. Vice-Versa QR Handover &amp; Return State Machine</h3>
                      <ul className="mt-2 flex flex-col gap-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        <li>• <strong>Pickup (Host → Renter):</strong> The host displays their Handover QR Pass. When the renter scans it, the booking transitions from <code>CONFIRMED</code> to <code>ACTIVE</code>, the live countdown timer starts on Home &amp; Rentals, and celebratory pop-ups appear for both Renter (<em>&ldquo;Yaay! Enjoy your item!&rdquo;</em>) and Host (<em>&ldquo;Wohoo! Your item is out on rent!&rdquo;</em>).</li>
                        <li>• <strong>Return (Renter → Host):</strong> When ready to return (either at the end of the timer or early via <strong>Return Item</strong>), the renter displays their Return QR Pass and the host receives a notification. Only when the host scans the renter’s Return QR Pass does the booking transition to <code>COMPLETED</code>, returning the listing to <code>AVAILABLE</code> and unlocking mutual 5★ review modals for both parties.</li>
                      </ul>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">3. Rental Extensions</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        If a renter needs the item longer, they can tap <strong>Extend +1d</strong> directly on the active rental card. The host receives an approval prompt in Rentals &amp; Notifications; approving automatically extends the return deadline and updates the rental total.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-5">
                      <h3 className="text-[17px] font-bold">4. Live Chat Typing Sync &amp; WebRTC Video Meet</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        In-app messaging synchronizes automatically every 2.5 seconds when visible (plus instant Socket.IO events) and displays a WhatsApp-style animated <strong>&ldquo;typing...&rdquo;</strong> indicator in both the header and message thread. For live visual checks, either party can start a <strong>WebRTC Video Meet</strong>—sending an incoming call alert to the host, transcribing spoken notes live, and saving a Gemini AI meeting summary straight into the chat conversation.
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
                  <h2 className="mt-2 text-[28px] font-bold">Commission Logic, Vault Withdrawals &amp; Points</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                    Rentlo charges ₹0 to create an account or browse gear. Platform fees apply only when a real rental completes checkout, and every rupee of host earnings flows into the interactive Rentlo Vault.
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[17px] font-bold text-[#DBFA52]">Per-Day Model (2% Fee · Keep 98%)</h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                        Built for high-demand daily gear like headphones, cameras, drones, and party speakers.
                      </p>
                      <div className="mt-3 rounded-xl bg-black/40 p-3 font-mono text-[12px] text-white/90">
                        Example: Sony A7 IV @ ₹1,500/day × 10 days
                        <br />• Gross Booking: ₹15,000
                        <br />• Platform Fee (2%): ₹300
                        <br />• Credited to Host Vault: <span className="text-[#DBFA52] font-bold">₹14,700</span>
                      </div>
                    </div>

                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[17px] font-bold text-[#DBFA52]">Per-Month Model (20% Fee · Keep 80%)</h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                        Designed for long-term monthly rentals such as studio rigs, laptops, or consoles.
                      </p>
                      <div className="mt-3 rounded-xl bg-black/40 p-3 font-mono text-[12px] text-white/90">
                        Example: Studio Rig @ ₹12,000/month × 1 mo
                        <br />• Gross Booking: ₹12,000
                        <br />• Platform Fee (20%): ₹2,400
                        <br />• Credited to Host Vault: <span className="text-[#DBFA52] font-bold">₹9,600</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-[18px] border border-white/15 bg-white/5 p-5">
                    <h3 className="text-[17px] font-bold text-[#DBFA52]">Vault Withdrawals &amp; 1:1 Gift Card Redemptions</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-white/80">
                      From the interactive <strong>CardFolder</strong> Vault on the Wallet page (and linked directly from Profile settings), hosts can withdraw available earnings at any time to their saved <strong>UPI ID</strong> or <strong>Bank Account</strong>, or redeem funds <strong>1:1 for instant Gift Cards</strong> (Amazon, Flipkart, Zomato, BookMyShow—e.g. ₹200 Vault balance = ₹200 gift voucher code) with every credit and debit logged in the Vault transaction history.
                    </p>
                  </div>

                  <div className="mt-5 rounded-[18px] border border-white/15 bg-white/5 p-5">
                    <h3 className="text-[17px] font-bold text-[#DBFA52]">Eco-Points &amp; Podium Leaderboard</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-white/80">
                      Rentlo rewards sustainable neighborhood sharing with real-time Eco-Points ranked on the Leaderboard (featuring a golden #1 center podium, #2 left, and #3 right):
                    </p>
                    <ul className="mt-3 grid gap-2 text-[13px] text-white/85 sm:grid-cols-2">
                      <li>• <strong>+10 pts:</strong> New user registration bonus</li>
                      <li>• <strong>+20 pts:</strong> Hosting a new item + handover</li>
                      <li>• <strong>+5 pts:</strong> Renting an item via QR handover</li>
                      <li>• <strong>+5 pts:</strong> Completing a 7-day active streak</li>
                    </ul>
                  </div>
                </div>
              )}

              {activeSection === 'stack' && (
                <Card className="p-6 md:p-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    <Sparkles size={13} /> 06 · POWERED BY (APIS, SECURITY &amp; SCALING)
                  </div>
                  <h2 className="mt-2 text-[28px] font-bold">External Services, Security &amp; Database Safeguards</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo integrates battle-tested external APIs for payments, AI, media, and geolocation while keeping database load lean and predictable.
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {EXTERNAL_SERVICES.map((svc) => (
                      <div key={svc.name} className="rounded-[16px] bg-[var(--bg-muted)] p-5">
                        <h3 className="text-[16px] font-bold">{svc.name}</h3>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">{svc.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-[16px] border border-[var(--line)] p-5">
                    <h3 className="text-[17px] font-bold">Database Load &amp; Security Safeguards</h3>
                    <ul className="mt-2 flex flex-col gap-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                      <li>• <strong>Read-Only Lean Queries &amp; Clamped Inputs:</strong> Listing and chat queries use lightweight lean projections, cap page sizes (max 50–60 records), and bound search/message lengths.</li>
                      <li>• <strong>Conditional Write Skipping:</strong> Chat polling skips database read-receipt writes completely unless unread messages actually exist for the active user.</li>
                      <li>• <strong>Modal &amp; Map Isolation:</strong> Overlays render via portals above the mobile navigation bar, while Leaflet map panes are stacking-isolated so map badges never overlap modals.</li>
                    </ul>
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

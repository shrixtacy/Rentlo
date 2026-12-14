'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Folder,
  FolderOpen,
  FileCode2,
  Layers,
  Cpu,
  Database,
  ShieldCheck,
  Wallet,
  Sparkles,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

type TreeNode = {
  name: string;
  type: 'dir' | 'file';
  note?: string;
  targetSection?: string;
  children?: TreeNode[];
};

const REPO_TREE: TreeNode[] = [
  {
    name: 'backend/src/',
    type: 'dir',
    targetSection: 'files',
    children: [
      {
        name: 'configs/',
        type: 'dir',
        children: [
          { name: 'cloudinary.config.js', type: 'file', note: 'Media CDN' },
          { name: 'email.config.js', type: 'file', note: 'Nodemailer SMTP' },
          { name: 'razorpay.config.js', type: 'file', note: 'Orders & HMAC' },
        ],
      },
      {
        name: 'models/',
        type: 'dir',
        children: [
          { name: 'user.model.js', type: 'file', note: 'userCode, wallet, points' },
          { name: 'listing.model.js', type: 'file', note: 'itemCode, 2dsphere geo' },
          { name: 'booking.model.js', type: 'file', note: 'QR tokens, returnRequested' },
          { name: 'conversation.model.js', type: 'file', note: 'typingBy map' },
          { name: 'message.model.js', type: 'file', note: 'Indexed chat thread' },
          { name: 'walletTransaction.model.js', type: 'file', note: 'Vault ledger' },
          { name: 'notification.model.js', type: 'file', note: 'In-app alerts' },
        ],
      },
      {
        name: 'controllers/',
        type: 'dir',
        children: [
          { name: 'auth.controller.js', type: 'file', note: 'OTP + Google OAuth' },
          { name: 'booking.controller.js', type: 'file', note: 'Vice-versa QR + extend' },
          { name: 'chat.controller.js', type: 'file', note: 'Live msgs + typing' },
          { name: 'payment.controller.js', type: 'file', note: 'Razorpay verify + Vault' },
          { name: 'listing.controller.js', type: 'file', note: 'Geo hotspots + toggle' },
        ],
      },
      {
        name: 'services/',
        type: 'dir',
        children: [
          { name: 'gemini.service.js', type: 'file', note: 'AI condition & summary' },
          { name: 'chat.service.js', type: 'file', note: 'Lean reads + smart read' },
          { name: 'listing.service.js', type: 'file', note: 'Geo query + itemCode' },
          { name: 'notification.service.js', type: 'file', note: 'Socket + DB alerts' },
        ],
      },
      {
        name: 'routes/',
        type: 'dir',
        children: [
          { name: 'index.js', type: 'file', note: 'REST router mount' },
          { name: 'wallet.routes.js', type: 'file', note: 'UPI / Bank / 1:1 Coupon' },
          { name: 'ai.routes.js', type: 'file', note: 'Gemini endpoints' },
        ],
      },
    ],
  },
  {
    name: 'frontend/src/',
    type: 'dir',
    targetSection: 'files',
    children: [
      {
        name: 'pages/',
        type: 'dir',
        children: [
          { name: 'Home.jsx', type: 'file', note: 'Feed, timer, GPS map' },
          { name: 'Explore.jsx', type: 'file', note: 'Search & filters' },
          { name: 'Rentals.jsx', type: 'file', note: 'QR scanner & passes' },
          { name: 'Messages.jsx', type: 'file', note: 'Live chat + Video Meet' },
          { name: 'Wallet.jsx', type: 'file', note: 'CardFolder Vault UI' },
          { name: 'Profile.jsx', type: 'file', note: 'Gyroscope Ticket + Theme' },
          { name: 'Leaderboard.jsx', type: 'file', note: 'Eco-Points podium' },
        ],
      },
      {
        name: 'components/',
        type: 'dir',
        children: [
          { name: 'ai/AskRentloAIModal.jsx', type: 'file', note: 'Portal gear planner' },
          { name: 'map/NearbyRentalsMap.jsx', type: 'file', note: 'Isolated Leaflet map' },
          { name: 'chat/VideoCallModal.jsx', type: 'file', note: 'WebRTC + AI summary' },
          { name: 'ui/admit-one-ticket.jsx', type: 'file', note: 'Gyroscope member pass' },
          { name: 'ui/card-folder.tsx', type: 'file', note: 'Interactive Vault card' },
        ],
      },
      {
        name: 'hooks/',
        type: 'dir',
        children: [
          { name: 'useLiveSync.js', type: 'file', note: 'In-flight lock + cooldown' },
        ],
      },
    ],
  },
  {
    name: 'landing/src/',
    type: 'dir',
    targetSection: 'architecture',
    children: [
      { name: 'app/page.tsx', type: 'file', note: 'CloudShader, CardDeal, Bento' },
      { name: 'app/how-it-works/page.tsx', type: 'file', note: 'Dual-track workflow' },
      { name: 'app/pricing/page.tsx', type: 'file', note: 'Vault earnings calculator' },
      { name: 'app/docs/page.tsx', type: 'file', note: 'This technical reference' },
    ],
  },
];

const NAV_SECTIONS = [
  { id: 'architecture', label: '1. System Architecture', icon: Layers },
  { id: 'files', label: '2. Folder & File Map', icon: FileCode2 },
  { id: 'apis', label: '3. APIs & External Services', icon: Cpu },
  { id: 'algorithms', label: '4. Core Logics & Algorithms', icon: Sparkles },
  { id: 'economy', label: '5. Vault & Eco-Points Math', icon: Wallet },
  { id: 'optimization', label: '6. Live Sync & DB Load', icon: Database },
];

const EXTERNAL_SERVICES = [
  {
    name: 'MongoDB Atlas + Geospatial 2dsphere',
    role: 'Primary database storing users, listings, bookings, messages, notifications, and Vault transactions. Uses 2dsphere indexes for radius discovery and active hotspot pins.',
  },
  {
    name: 'Razorpay Standard Checkout',
    role: 'Creates payment orders (POST /api/create-order) and verifies cryptographic signatures via HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET) before confirming bookings.',
  },
  {
    name: 'Google Gemini AI',
    role: 'Scores handover/return item photos for condition verification, matches natural-language event prompts to real listings, and summarizes WebRTC Video Meet transcripts directly into chat.',
  },
  {
    name: 'Cloudinary CDN',
    role: 'Handles multipart gear photo and avatar uploads with automatic optimization and CDN delivery so binary assets never bloat MongoDB.',
  },
  {
    name: 'Google OAuth 2.0 + Nodemailer SMTP',
    role: 'Supports one-tap Google Sign-In alongside Email + 6-digit OTP authentication and branded HTML welcome emails, guarded against cross-provider account conflicts.',
  },
  {
    name: 'OpenStreetMap / Leaflet + WebRTC',
    role: 'Powers the interactive neighborhood GPS map & hotspots overlay plus peer-to-peer WebRTC Video Meet with live speech transcription.',
  },
];

function TreeBranch({
  node,
  depth = 0,
  onSelectSection,
}: {
  node: TreeNode;
  depth?: number;
  onSelectSection: (id: string) => void;
}) {
  const [open, setOpen] = useState(depth < 1);

  if (node.type === 'file') {
    return (
      <div
        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[12px] text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)]"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <span className="flex items-center gap-1.5 font-mono truncate">
          <FileCode2 size={12} className="shrink-0 text-[var(--focus)]" />
          <span className="truncate">{node.name}</span>
        </span>
        {node.note && (
          <span className="shrink-0 font-mono text-[10px] opacity-65">{node.note}</span>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (node.targetSection) onSelectSection(node.targetSection);
        }}
        className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left font-mono text-[12px] font-semibold text-[var(--ink)] hover:bg-[var(--bg-muted)] cursor-pointer"
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
      >
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        {open ? (
          <FolderOpen size={13} className="shrink-0 text-[var(--focus)]" />
        ) : (
          <Folder size={13} className="shrink-0 text-[var(--focus)]" />
        )}
        <span>{node.name}</span>
      </button>
      {open &&
        node.children?.map((child) => (
          <TreeBranch
            key={`${node.name}-${child.name}`}
            node={child}
            depth={depth + 1}
            onSelectSection={onSelectSection}
          />
        ))}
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
        <div className="mx-auto max-w-[1340px] px-4 py-10 md:px-8">
          {/* Header */}
          <div className="max-w-3xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Technical Reference &amp; Architecture
            </div>
            <h1 className="mt-2 text-[38px] font-bold tracking-tight md:text-[48px]">
              Rentlo Documentation
            </h1>
            <p className="mt-2 text-[16px] text-[var(--ink-2)]">
              Complete breakdown of Rentlo’s 3-service architecture, folder-by-folder codebase map, external APIs, QR state machine, Vault commission math, and MongoDB sync optimizations.
            </p>
          </div>

          {/* Dual Section: Left Floating Tree + Right Content */}
          <div className="mt-10 grid gap-8 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
            {/* Left Floating Box: Directory Tree + Quick Jump */}
            <aside className="lg:sticky lg:top-24 flex flex-col gap-4">
              <Card className="border border-[var(--line)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-raised)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                    Rentlo / Directory Tree
                  </span>
                  <span className="rounded-full bg-[#DBFA52] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                    3 Apps
                  </span>
                </div>
                <div className="mt-2.5 max-h-[42vh] overflow-y-auto pr-1">
                  {REPO_TREE.map((node) => (
                    <TreeBranch key={node.name} node={node} onSelectSection={scrollTo} />
                  ))}
                </div>
              </Card>

              <Card className="border border-[var(--line)] bg-[var(--bg-surface)] p-3.5">
                <div className="px-2 pb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-2)]">
                  On This Page
                </div>
                <nav className="flex flex-col gap-1">
                  {NAV_SECTIONS.map((sec) => {
                    const Icon = sec.icon;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollTo(sec.id)}
                        className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium text-[var(--ink-2)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <Icon size={14} className="shrink-0 text-[var(--focus)]" />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </Card>
            </aside>

            {/* Right Content Area */}
            <div className="flex flex-col gap-10">
              {/* 1. System Architecture */}
              <section id="architecture" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    01 · SYSTEM ARCHITECTURE
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">Three-Service Vercel Topology</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Rentlo is split into three independently deployed Vercel projects sharing one MongoDB Atlas cluster, Razorpay merchant integration, Cloudinary CDN, and Google OAuth credentials:
                  </p>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[18px] bg-[#111311] p-4 text-white">
                      <div className="font-mono text-[11px] text-[#DBFA52]">LANDING (Next.js 15)</div>
                      <div className="mt-1 font-mono text-[12px] text-white/80">rentlo-landing.vercel.app</div>
                      <p className="mt-2 text-[12px] text-white/70">
                        Marketing site, interactive Vault calculator, documentation, and PWA install entry.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">APP PWA (React 18 + Vite)</div>
                      <div className="mt-1 font-mono text-[12px] text-[var(--ink)]">rentlo-app.vercel.app</div>
                      <p className="mt-2 text-[12px] text-[var(--ink-2)]">
                        Installable mobile-first PWA with Workbox auto-updates, offline drafts, gyroscope ticket, and live sync.
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-[var(--bg-muted)] p-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--focus)]">BACKEND API (Express)</div>
                      <div className="mt-1 font-mono text-[12px] text-[var(--ink)]">rentlo-backend-omega.vercel.app</div>
                      <p className="mt-2 text-[12px] text-[var(--ink-2)]">
                        REST API + Mongoose ODM + Socket.IO/REST hybrid signaling for chat, typing, and WebRTC calls.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* 2. Codebase Folder & File-Wise Understanding */}
              <section id="files" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    02 · CODEBASE MAP
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">Folder &amp; File-Wise Responsibilities</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="font-mono text-[13px] font-bold">backend/src/models/ &amp; services/</h3>
                      <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                        13 Mongoose schemas (`User`, `Listing`, `Booking`, `Conversation`, `Message`, `WalletTransaction`, `Notification`, `CallRoom`, `OTP`, `Review`, `Dispute`) paired with domain services for Razorpay verification, Gemini AI, Cloudinary uploads, and lean queries.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="font-mono text-[13px] font-bold">backend/src/controllers/ &amp; routes/</h3>
                      <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                        JWT-protected endpoints for dual QR handover/return (`booking.controller.js`), REST typing heartbeat (`chat.controller.js`), Vault payouts (`wallet.routes.js`), and GPS hotspots (`listing.controller.js`).
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="font-mono text-[13px] font-bold">frontend/src/pages/ &amp; hooks/</h3>
                      <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                        Core views (`Home`, `Explore`, `Rentals`, `Messages`, `Wallet`, `Profile`, `Leaderboard`, `CreateListing`, `ListingDetail`) connected via `useLiveSync.js` and `AuthContext` / `ThemeContext`.
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="font-mono text-[13px] font-bold">frontend/src/components/</h3>
                      <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                        Specialized UI modules: `AskRentloAIModal` (portaled above nav/map), `NearbyRentalsMap` (isolated Leaflet stack), `VideoCallModal`, `AdmitOneTicket` (gyroscope), and `CardFolder` (Vault UI).
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* 3. APIs & External Services */}
              <section id="apis" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    03 · INTEGRATIONS
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">APIs &amp; External Services</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {EXTERNAL_SERVICES.map((svc) => (
                      <div key={svc.name} className="rounded-[16px] bg-[var(--bg-muted)] p-4">
                        <h3 className="text-[15px] font-bold">{svc.name}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{svc.role}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </section>

              {/* 4. Core Logics & Algorithms */}
              <section id="algorithms" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    04 · CORE ALGORITHMS
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">IDs, QR State Machine &amp; Auth Guard</h2>
                  <div className="mt-5 flex flex-col gap-4">
                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">1. Deterministic User &amp; Item IDs</h3>
                      <p className="mt-1 font-mono text-[12px] text-[var(--ink-2)]">
                        userCode = UPPERCASE_PREFIX(name, 4) + PAD4(userCount + 1) → e.g. SHRI0001
                        <br />
                        itemCode = userCode + PAD4(user.nextItemSeq) → e.g. SHRI00010001, SHRI00010002
                      </p>
                      <p className="mt-2 text-[13px] text-[var(--ink-2)]">
                        Helps hosts distinguish identical items (such as two JBL headphones) by rental timer and visibility status.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">2. Vice-Versa QR Handover &amp; Return Flow</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        <strong>CONFIRMED</strong> (Razorpay verified) → Renter scans Host’s Handover QR (`POST /bookings/scan-handover`) → Status becomes <strong>ACTIVE</strong>, countdown starts, and celebration pop-ups fire for both users → Renter taps Return Item (`POST /bookings/:id/end-early`) setting `returnRequested = true` → Host scans Renter’s Return QR (`POST /bookings/scan-return`) → Status becomes <strong>COMPLETED</strong>, listing returns to <strong>AVAILABLE</strong>, and mutual 5★ review modals unlock.
                      </p>
                    </div>

                    <div className="rounded-[16px] border border-[var(--line)] p-4">
                      <h3 className="text-[16px] font-bold">3. Auth Provider Conflict Protection &amp; Auto-Drafts</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                        Accounts created via Google OAuth reject Email+OTP login with a prompt to continue via Google (and vice versa). On the frontend, `CreateListing` persists form state + images to `localStorage` on every keystroke so offline drops never lose drafts.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              {/* 5. Vault & Eco-Points Math */}
              <section id="economy" className="scroll-mt-24">
                <Card className="p-6 md:p-8 bg-[#111311] text-white">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#DBFA52]">
                    05 · ECONOMY &amp; REWARDS
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">Commission, Vault &amp; Eco-Points Math</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[16px] font-bold text-[#DBFA52]">Platform Commission &amp; Vault</h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] text-white/80">
                        <li>• <strong>Per-Day Model:</strong> 2% platform fee → Host receives <strong>98%</strong> in Rentlo Vault.</li>
                        <li>• <strong>Per-Month Model:</strong> 20% platform fee → Host receives <strong>80%</strong> in Rentlo Vault.</li>
                        <li>• <strong>Withdrawals:</strong> Instant transfer to saved UPI ID, Bank Account, or <strong>1:1 Gift Cards</strong> (e.g. ₹200 Vault balance = ₹200 Amazon/Flipkart/Zomato/BookMyShow voucher).</li>
                      </ul>
                    </div>
                    <div className="rounded-[18px] border border-white/15 bg-white/5 p-5">
                      <h3 className="text-[16px] font-bold text-[#DBFA52]">Eco-Points Leaderboard Logic</h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] text-white/80">
                        <li>• <strong>+10 pts:</strong> New user registration bonus</li>
                        <li>• <strong>+20 pts:</strong> Hosting a new item (plus +20 pts on completed handover)</li>
                        <li>• <strong>+5 pts:</strong> Renting an item &amp; completing QR handover</li>
                        <li>• <strong>+5 pts:</strong> 7-day active streak bonus</li>
                      </ul>
                    </div>
                  </div>
                </Card>
              </section>

              {/* 6. Live Sync & MongoDB Load Optimization */}
              <section id="optimization" className="scroll-mt-24">
                <Card className="p-6 md:p-8">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--focus)]">
                    06 · PERFORMANCE &amp; SCALING
                  </div>
                  <h2 className="mt-1 text-[28px] font-bold">Live Sync &amp; MongoDB Load Protection</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                    Because Vercel serverless functions do not hold persistent WebSockets, Rentlo pairs Socket.IO with a lightweight REST sync layer engineered to protect MongoDB Atlas:
                  </p>
                  <ul className="mt-4 flex flex-col gap-2 text-[14px] text-[var(--ink-2)]">
                    <li>• <strong>Visible-Tab Only + In-Flight Lock:</strong> `useLiveSync.js` skips polling when backgrounded or while a previous request is still pending, with a `2000ms` cooldown on focus/visibility bursts.</li>
                    <li>• <strong>Conditional Write Skipping:</strong> `chat.service.js` skips `Message.updateMany` writes unless unread messages actually exist for the current user.</li>
                    <li>• <strong>Lean Reads &amp; Input Clamping:</strong> Read queries use `.lean()`, pagination caps (`50` listings / `60` messages), and bounded strings (`80`-char search / `2000`-char chat).</li>
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={`${appUrl}/register`}>
                      <Button size="lg">Launch Rentlo App</Button>
                    </a>
                    <Link href="/how-it-works">
                      <Button size="lg" variant="secondary">Interactive Workflow →</Button>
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

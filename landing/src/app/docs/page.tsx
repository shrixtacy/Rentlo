'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, Card, cn } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

interface DocSection {
  id: string;
  group: string;
  title: string;
  summary: string;
  body: string[];
  code?: string;
}

const DOCS: DocSection[] = [
  {
    id: 'overview',
    group: 'Getting Started',
    title: 'Platform Overview',
    summary: 'How Rentlo connects local owners and renters with escrow-protected bookings.',
    body: [
      'Rentlo is a peer-to-peer rental marketplace built with a React PWA client and a Node.js + Express + MongoDB REST API.',
      'All availability checks, booking state transitions, Razorpay payment verification, and Cloudinary media uploads are coordinated server-side.',
    ],
  },
  {
    id: 'quickstart',
    group: 'Getting Started',
    title: 'Listing & Renting Quickstart',
    summary: 'Go from signing up to your first verified rental in minutes.',
    body: [
      '1. Create your account and complete profile verification.',
      '2. Owners: upload gear photos, set a daily rate, refundable security deposit, and pickup city.',
      '3. Renters: browse nearby listings, pick available dates, and complete Razorpay escrow checkout.',
      '4. Meet for handover, log pickup photos, and return on time for automatic deposit release.',
    ],
  },
  {
    id: 'escrow',
    group: 'Trust & Payments',
    title: 'Razorpay Escrow & Deposits',
    summary: 'How rental fees and refundable security deposits are protected.',
    body: [
      'Every booking separates the rental fee from the refundable security deposit.',
      'Deposits remain protected until the owner confirms the item has been returned in the documented handover condition.',
    ],
    code: `// Booking payment breakdown\n{\n  rentalDays: 3,\n  dailyRate: 1400,\n  securityDeposit: 5000,\n  totalAuthorized: 9200 // ₹4,200 rental + ₹5,000 refundable deposit\n}`,
  },
  {
    id: 'handover',
    group: 'Trust & Payments',
    title: 'Pickup & Return Checklists',
    summary: 'Timestamped photo proof for both renters and owners.',
    body: [
      'At pickup, both parties verify accessories, serial numbers, and existing wear using Cloudinary-hosted photos.',
      'On return, any new damage claims are evaluated against the original handover log before deposit release.',
    ],
  },
  {
    id: 'api-auth',
    group: 'REST API',
    title: 'Authentication & Listings',
    summary: 'JWT-authenticated endpoints for listings, bookings, and notifications.',
    body: [
      'The Rentlo backend exposes RESTful endpoints for user auth, listing search, booking creation, and Razorpay webhook verification.',
    ],
    code: `curl -H "Authorization: Bearer $TOKEN" \\\n  http://localhost:4000/api/listings`,
  },
];

export default function DocsPage() {
  const [activeId, setActiveId] = useState(DOCS[0]!.id);
  const [copied, setCopied] = useState(false);

  const activeDoc = DOCS.find((d) => d.id === activeId) ?? DOCS[0]!;
  const groups = Array.from(new Set(DOCS.map((d) => d.group)));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Left Document Tree */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Card className="p-4">
              <div className="mb-3 px-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
                Documentation
              </div>
              <div className="flex flex-col gap-5">
                {groups.map((grp) => (
                  <div key={grp}>
                    <div className="mb-1.5 px-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-2)]">
                      {grp}
                    </div>
                    <div className="flex flex-col gap-1">
                      {DOCS.filter((d) => d.group === grp).map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setActiveId(doc.id)}
                          className={cn(
                            'rounded-[10px] px-3 py-2 text-left text-[14px] font-medium transition-colors cursor-pointer',
                            doc.id === activeId
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)]',
                          )}
                        >
                          {doc.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </aside>

          {/* Right Reading Pane */}
          <Card className="min-h-[540px] p-6 md:p-10">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              {activeDoc.group}
            </div>
            <h1 className="mt-2 text-[34px] font-bold tracking-tight">{activeDoc.title}</h1>
            <p className="mt-2 text-[16px] text-[var(--ink-2)]">{activeDoc.summary}</p>

            <div className="mt-6 flex flex-col gap-4 border-t border-[var(--line)] pt-6 text-[15px] leading-relaxed">
              {activeDoc.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            {activeDoc.code && (
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase text-[var(--ink-2)]">
                    Example
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      void navigator.clipboard.writeText(activeDoc.code!);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                <pre className="overflow-x-auto rounded-[16px] border border-[var(--line)] bg-[var(--bg-muted)] p-5 font-mono text-[13px]">
                  {activeDoc.code}
                </pre>
              </div>
            )}
          </Card>
        </div>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

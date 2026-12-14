'use client';

import React, { useState } from 'react';
import {
  PRICING_CONFIG,
  SUPPORTED_CURRENCIES,
  formatPlanPrice,
  type SupportedCurrency,
} from '../../lib/pricing';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

export default function PricingPage() {
  const [currency, setCurrency] = useState<SupportedCurrency>('INR');
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1280px] px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
              ■ Plans &amp; Fees
            </div>
            <h1 className="mt-2 text-[42px] font-bold tracking-tight">Pricing</h1>
            <p className="mt-1 text-[16px] text-[var(--ink-2)]">{PRICING_CONFIG.subheadline}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] p-1">
            {SUPPORTED_CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setCurrency(c.code)}
                className={`rounded-full px-3 py-1.5 font-mono text-[12px] font-medium cursor-pointer ${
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

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PRICING_CONFIG.plans.map((plan) => (
            <Card key={plan.key} className={plan.popular ? 'border-2 border-[var(--focus)]' : ''}>
              <div className="flex items-center justify-between">
                <h2 className="text-[22px] font-bold">{plan.name}</h2>
                {plan.popular && (
                  <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                    Recommended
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
                  Get started with {plan.name}
                </Button>
              </a>
            </Card>
          ))}
        </div>

        <Card className="mt-12 overflow-x-auto p-0">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[var(--line)] bg-[var(--bg-muted)] text-[12px] uppercase text-[var(--ink-2)]">
              <tr>
                <th className="px-5 py-3.5">Capability</th>
                {PRICING_CONFIG.plans.map((p) => (
                  <th key={p.key} className="px-5 py-3.5">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              <tr>
                <td className="px-5 py-3 font-medium">Active listings</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3 font-mono">
                    {p.maxListings === null ? 'Unlimited' : `Up to ${p.maxListings}`}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">Platform service fee</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3 font-mono">
                    {p.platformFee}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">Monthly bookings</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3 font-mono">
                    {p.maxMonthlyBookings === null
                      ? 'Unlimited'
                      : p.maxMonthlyBookings.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">Razorpay Escrow Protection</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3">
                    {p.capabilities.escrowProtection ? 'Included' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">Priority Search Placement</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3">
                    {p.capabilities.prioritySearch ? 'Included' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">CSV Payout Reports</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3">
                    {p.capabilities.csvExport ? 'Included' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium">Dedicated Dispute Support</td>
                {PRICING_CONFIG.plans.map((p) => (
                  <td key={p.key} className="px-5 py-3">
                    {p.capabilities.disputeSupport ? 'Included' : '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
        </div>
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

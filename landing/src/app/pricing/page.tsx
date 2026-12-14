'use client';

import React, { useState } from 'react';
import {
  PRICING_CONFIG,
  SUPPORTED_CURRENCIES,
  formatPlanExample,
  type SupportedCurrency,
} from '../../lib/pricing';
import { Button, Card } from '../../components/ui/primitives';
import { InteractiveEnvelopeFooter, SiteHeader } from '../../components/SiteChrome';

export default function PricingPage() {
  const [currency, setCurrency] = useState<SupportedCurrency>('INR');
  const [model, setModel] = useState<'day' | 'month'>('day');
  const [unitPrice, setUnitPrice] = useState<number>(1500);
  const [duration, setDuration] = useState<number>(10);

  const sym = SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.symbol ?? '₹';
  const gross = Math.max(0, unitPrice) * Math.max(1, duration);
  const feeRate = model === 'day' ? 0.02 : 0.2;
  const platformFee = Math.round(gross * feeRate);
  const netVault = gross - platformFee;

  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <div className="mx-auto max-w-[1280px] px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
                ■ Transparent Commission &amp; Vault Math
              </div>
              <h1 className="mt-2 text-[42px] font-bold tracking-tight">Pricing &amp; Fees</h1>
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

          {/* Interactive Vault Earnings Calculator */}
          <div className="mt-10 rounded-[24px] border border-white/10 bg-[#111311] p-6 text-white shadow-[var(--shadow-raised)] md:p-8">
            <div className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-center">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-[#DBFA52]">
                  ■ Live Vault Earnings Calculator
                </div>
                <h2 className="mt-2 text-[26px] font-bold tracking-tight md:text-[32px]">
                  See what your idle gear actually earns.
                </h2>
                <p className="mt-2 text-[14px] text-white/75">
                  Item prices depend on product, category, owner &amp; condition. Pick your hosting model and test real numbers:
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setModel('day');
                      setUnitPrice(1500);
                      setDuration(10);
                    }}
                    className={`rounded-full px-4 py-2 text-[13px] font-bold cursor-pointer transition-colors ${
                      model === 'day'
                        ? 'bg-[#DBFA52] text-[#111311]'
                        : 'bg-white/10 text-white hover:bg-white/15'
                    }`}
                  >
                    Per-Day Hosting (2% Fee)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModel('month');
                      setUnitPrice(12000);
                      setDuration(1);
                    }}
                    className={`rounded-full px-4 py-2 text-[13px] font-bold cursor-pointer transition-colors ${
                      model === 'month'
                        ? 'bg-[#DBFA52] text-[#111311]'
                        : 'bg-white/10 text-white hover:bg-white/15'
                    }`}
                  >
                    Per-Month Hosting (20% Fee)
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase text-white/65">
                      Your Item Rate ({sym} / {model})
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
                      className="rounded-[14px] border border-white/15 bg-white/10 px-4 py-2.5 font-mono text-[16px] font-bold text-white focus:border-[#DBFA52] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase text-white/65">
                      Booked {model === 'day' ? 'Days' : 'Months'}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={model === 'day' ? 90 : 12}
                      value={duration}
                      onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 1))}
                      className="rounded-[14px] border border-white/15 bg-white/10 px-4 py-2.5 font-mono text-[16px] font-bold text-white focus:border-[#DBFA52] focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-[22px] border border-[#DBFA52]/30 bg-white/5 p-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#DBFA52]">
                  Rentlo Vault Settlement
                </div>
                <div className="mt-4 flex flex-col gap-3 text-[14px]">
                  <div className="flex items-center justify-between text-white/75">
                    <span>Gross Rental Value</span>
                    <span className="font-mono font-bold text-white">
                      {sym}{gross.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-white/75">
                    <span>Platform Fee ({model === 'day' ? '2%' : '20%'})</span>
                    <span className="font-mono font-bold text-white/90">
                      −{sym}{platformFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="border-t border-white/15 pt-3 flex items-baseline justify-between">
                    <span className="font-semibold text-white">You Keep in Vault</span>
                    <span className="font-mono text-[32px] font-extrabold text-[#DBFA52]">
                      {sym}{netVault.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[12px] text-white/65">
                  Withdraw anytime to UPI, Bank Account, or redeem 1:1 brand Gift Cards (Amazon, Flipkart, Zomato, BookMyShow).
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PRICING_CONFIG.plans.map((plan) => {
              const ex = plan.exampleByCurrency[currency] ?? plan.exampleByCurrency.INR;
              return (
                <Card key={plan.key} className={plan.popular ? 'border-2 border-[var(--focus)]' : ''}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-[22px] font-bold">{plan.name}</h2>
                    {plan.popular && (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                        Best Margin
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--ink-2)]">{plan.tagline}</p>

                  <div className="mt-5 rounded-[16px] bg-[var(--bg-muted)] p-4">
                    <div className="font-mono text-[11px] uppercase text-[var(--ink-2)]">
                      {plan.headlineMetric}
                    </div>
                    <div className="mt-1 text-[34px] font-extrabold tracking-tight">
                      {plan.key === 'starter' ? '₹0 Sub Fee' : formatPlanExample(plan, currency)}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--ink-2)]">
                      {plan.key === 'starter'
                        ? plan.subMetric
                        : `Net kept from ${ex.unit} (${plan.subMetric})`}
                    </div>
                  </div>

                  <ul className="mt-5 flex flex-col gap-2 text-[14px] text-[var(--ink-2)]">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                  <a href={`${appUrl}/register`} className="mt-6 block">
                    <Button className="w-full" variant={plan.popular ? 'primary' : 'secondary'}>
                      Start with {plan.name}
                    </Button>
                  </a>
                </Card>
              );
            })}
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
                      Unlimited
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">Platform commission</td>
                  {PRICING_CONFIG.plans.map((p) => (
                    <td key={p.key} className="px-5 py-3 font-mono">
                      {p.platformFee}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">What you keep</td>
                  {PRICING_CONFIG.plans.map((p) => (
                    <td key={p.key} className="px-5 py-3 font-mono">
                      {p.hostKeep}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">Razorpay Escrow &amp; QR Passes</td>
                  {PRICING_CONFIG.plans.map((p) => (
                    <td key={p.key} className="px-5 py-3">
                      {p.capabilities.escrowProtection ? 'Included' : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">UPI, Bank &amp; 1:1 Gift Cards</td>
                  {PRICING_CONFIG.plans.map((p) => (
                    <td key={p.key} className="px-5 py-3">
                      {p.capabilities.vaultInstantPayout ? 'Included' : '—'}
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

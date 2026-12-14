'use client';

import React from 'react';
import Link from 'next/link';
import CardNav, { type CardNavItem } from './ui/CardNav';
import PushpinTearFooter from './ui/pushpin-tear-footer';

export function SiteHeader() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  const items: CardNavItem[] = [
    {
      label: 'Explore',
      description: 'Browse verified local gear, escrow checkout & rental categories.',
      links: [
        { label: 'How it works', href: '/how-it-works' },
        { label: 'Pricing & Fees', href: '/pricing' },
        { label: 'Documentation', href: '/docs' },
      ],
    },
    {
      label: 'Marketplace',
      description: 'Rent items near you or list your own idle equipment.',
      bgColor: '#D6F26B',
      textColor: '#1B2200',
      links: [
        { label: 'Browse Listings', href: appUrl },
        { label: 'Sign in', href: `${appUrl}/login` },
        { label: 'List an Item', href: `${appUrl}/listings/create` },
      ],
    },
    {
      label: 'Company',
      description: 'Trust & safety principles, privacy & direct support.',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'Privacy', href: '/privacy' },
      ],
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4">
      <div className="pointer-events-auto mx-auto max-w-[920px]">
        <CardNav
          logo={
            <span className="flex items-center gap-2 text-[19px] font-bold tracking-tight">
              <span className="inline-block h-2.5 w-2.5 rounded-[3px] border border-[#1B2200]/20 bg-[#D6F26B]" />
              Rentlo
            </span>
          }
          logoAlt="Rentlo home"
          logoHref="/"
          items={items}
          cta={{ label: 'Get started', href: `${appUrl}/register` }}
          theme="light"
          surface="glass"
          accentColor="#D6F26B"
          cardEffect="rise"
          openOn="click"
          maxWidth={920}
          linkComponent={Link}
        />
      </div>
    </div>
  );
}

export function InteractiveEnvelopeFooter() {
  const appUrl =
    process.env.NEXT_PUBLIC_DASHBOARD_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://rentlo-app.vercel.app' : 'http://localhost:5173');

  return (
    <div className="sticky bottom-0 z-0 w-full">
      <PushpinTearFooter
        brand="Rentlo."
        name="Rentlo"
        logo={
          <span
            style={{
              fontSize: '1.35em',
              fontWeight: 700,
              letterSpacing: '-0.03em',
            }}
          >
            Rentlo
          </span>
        }
        logoHref="/"
        sheet="#0F3D1E"
        sheetInk="#D6F26B"
        paper="#F7F6F1"
        paperInk="#202328"
        seed={14}
        height="100svh"
        email="support@rentlo.app"
        newsletter={{ label: 'new gear drops, once a month', placeholder: 'you@example.com' }}
        status={{ label: 'live in Indian cities', href: `${appUrl}/login?mode=register` }}
        mark="RNT / 2026"
        timeZone="Asia/Kolkata"
        timeLabel="IST"
        columns={[
          {
            title: 'marketplace',
            links: [
              { label: 'How it works', href: '/how-it-works' },
              { label: 'Pricing', href: '/pricing' },
              { label: 'Documentation', href: '/docs' },
            ],
            cta: { label: 'rent.', href: appUrl },
          },
          {
            title: 'company',
            links: [
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
              { label: 'Sign in', href: `${appUrl}/login` },
            ],
            cta: { label: 'talk.', href: '/contact' },
          },
        ]}
        sideLinks={[
          { icon: 'shield', label: 'privacy', href: '/privacy' },
          { icon: 'doc', label: 'terms', href: '/terms' },
        ]}
        chat={{ label: 'contact', href: '/contact' }}
        copyright="© 2026 Rentlo"
        credit="peer-to-peer rental marketplace"
        handle={{ label: '@rentlo', href: '/' }}
        onSubscribe={() => {
          // Newsletter subscription handled gracefully without external dependency
        }}
      />
    </div>
  );
}

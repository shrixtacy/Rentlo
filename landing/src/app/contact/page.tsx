'use client';

import React from 'react';
import {
  InteractiveEnvelopeFooter,
  SiteHeader,
} from '../../components/SiteChrome';
import { ContactWithGlobe } from '../../components/ui/contact-with-globe';

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative z-10 bg-[var(--bg-app)] pt-20 pb-12 shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
        <ContactWithGlobe />
      </main>
      <InteractiveEnvelopeFooter />
    </div>
  );
}

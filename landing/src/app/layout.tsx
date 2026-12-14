import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { SmoothScroll } from '../components/ui/SmoothScroll';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Rentlo — Peer-to-Peer Rental Marketplace for Everyday Gear',
  description:
    'Rent cameras, tools, camping equipment, and electronics from verified people nearby—or earn from your idle gear with escrow-protected bookings.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,600,700,800&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}

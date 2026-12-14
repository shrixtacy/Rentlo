import Link from 'next/link';
import { Card } from '../../components/ui/primitives';

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Card>
        <p className="font-mono text-[11px] uppercase text-[var(--ink-2)]">
          Rentlo Marketplace Terms
        </p>
        <h1 className="mt-2 text-[28px] font-semibold">Terms of Service</h1>
        <p className="mt-4 text-[14px] text-[var(--ink-2)]">
          By listing or renting items on Rentlo, owners agree to provide accurate item descriptions
          and working equipment, and renters agree to return items on time in the same condition
          documented at handover. Security deposits are governed by the listing&apos;s handover
          checklist and Rentlo dispute guidelines.
        </p>
        <Link href="/" className="mt-6 inline-block text-[14px] underline">
          ← Back to home
        </Link>
      </Card>
    </main>
  );
}

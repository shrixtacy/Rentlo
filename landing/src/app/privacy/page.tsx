import Link from 'next/link';
import { Card } from '../../components/ui/primitives';

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Card>
        <p className="font-mono text-[11px] uppercase text-[var(--ink-2)]">
          Rentlo Trust &amp; Privacy
        </p>
        <h1 className="mt-2 text-[28px] font-semibold">Privacy Policy</h1>
        <p className="mt-4 text-[14px] text-[var(--ink-2)]">
          Rentlo collects only the information required to verify accounts, process escrow-backed
          rental bookings, and coordinate local item handovers (name, email, phone, and pickup
          location). Payment details are handled securely via Razorpay and never stored in plain
          text.
        </p>
        <Link href="/" className="mt-6 inline-block text-[14px] underline">
          ← Back to home
        </Link>
      </Card>
    </main>
  );
}

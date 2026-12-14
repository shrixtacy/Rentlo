export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP';

export const SUPPORTED_CURRENCIES: { code: SupportedCurrency; label: string; symbol: string }[] = [
  { code: 'INR', label: 'INR ₹', symbol: '₹' },
  { code: 'USD', label: 'USD $', symbol: '$' },
  { code: 'EUR', label: 'EUR €', symbol: '€' },
  { code: 'GBP', label: 'GBP £', symbol: '£' },
];

export interface PricingPlan {
  key: 'starter' | 'plus' | 'pro';
  name: string;
  tagline: string;
  popular?: boolean;
  prices: Record<SupportedCurrency, number>;
  maxListings: number | null;
  platformFee: string;
  maxMonthlyBookings: number | null;
  capabilities: {
    escrowProtection: boolean;
    prioritySearch: boolean;
    csvExport: boolean;
    disputeSupport: boolean;
  };
  features: string[];
}

export const PRICING_CONFIG: {
  headline: string;
  subheadline: string;
  plans: PricingPlan[];
} = {
  headline: 'Simple, transparent fees: 2% daily · 20% monthly.',
  subheadline:
    'Join Rentlo for ₹0. Hosts choose Per-Day (2% fee) or Per-Month (20% fee) per item and withdraw earnings anytime via Rentlo Vault.',
  plans: [
    {
      key: 'starter',
      name: 'Renter & Neighbor',
      tagline: 'Browse, chat, video-check & book local gear with ₹0 subscription.',
      prices: { INR: 0, USD: 0, EUR: 0, GBP: 0 },
      maxListings: 5,
      platformFee: '2% daily · 20% monthly',
      maxMonthlyBookings: null,
      capabilities: {
        escrowProtection: true,
        prioritySearch: false,
        csvExport: false,
        disputeSupport: true,
      },
      features: [
        '₹0 account & OTP / Google sign-in',
        'Live GPS Hotspots Map & Gemini AI Planner',
        'Vice-versa QR Handover & Return Passes',
        'Live chat, typing status & WebRTC Video Meet',
      ],
    },
    {
      key: 'plus',
      name: 'Per-Day Host',
      tagline: 'Ideal for cameras, speakers, tools & weekend gear.',
      popular: true,
      prices: { INR: 0, USD: 0, EUR: 0, GBP: 0 },
      maxListings: null,
      platformFee: '2% flat per day',
      maxMonthlyBookings: null,
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        csvExport: true,
        disputeSupport: true,
      },
      features: [
        'Only 2% platform fee — keep 98% in Vault',
        'Unique Item IDs (e.g. SHRI00010001) & On/Off toggle',
        'Auto-drafts + Gemini AI condition verification',
        'Withdraw to UPI, Bank, or 1:1 Gift Cards',
      ],
    },
    {
      key: 'pro',
      name: 'Per-Month Host',
      tagline: 'Built for laptops, consoles, studio rigs & long-term gear.',
      prices: { INR: 0, USD: 0, EUR: 0, GBP: 0 },
      maxListings: null,
      platformFee: '20% per month',
      maxMonthlyBookings: null,
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        csvExport: true,
        disputeSupport: true,
      },
      features: [
        '20% platform fee on monthly rentals',
        'Custom max hosting duration & extension approvals',
        'Vault ledger with instant Razorpay settlement',
        '+20 Eco-Points per hosted item on Leaderboard',
      ],
    },
  ],
};

export function formatPlanPrice(plan: PricingPlan, currency: SupportedCurrency): string {
  const sym = SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.symbol ?? '₹';
  const amount = plan.prices[currency] ?? 0;
  if (amount === 0) return `${sym}0`;
  return `${sym}${amount.toLocaleString('en-IN')}/mo`;
}

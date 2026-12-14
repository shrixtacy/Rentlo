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
  headline: 'Simple, transparent fees for every renter & owner.',
  subheadline: 'Start free as a renter or casual owner. Upgrade only when you scale your rental inventory.',
  plans: [
    {
      key: 'starter',
      name: 'Casual Renter',
      tagline: 'Pay only when you book an item near you.',
      prices: { INR: 0, USD: 0, EUR: 0, GBP: 0 },
      maxListings: 3,
      platformFee: '10% per booking',
      maxMonthlyBookings: 10,
      capabilities: {
        escrowProtection: true,
        prioritySearch: false,
        csvExport: false,
        disputeSupport: false,
      },
      features: [
        'Free account & KYC verification',
        'Browse all local gear & listings',
        'Escrow-protected Razorpay checkout',
        'Direct in-app chat with owners',
      ],
    },
    {
      key: 'plus',
      name: 'Owner Plus',
      tagline: 'For active lenders listing cameras, tools & gear.',
      popular: true,
      prices: { INR: 499, USD: 7, EUR: 6, GBP: 5 },
      maxListings: 25,
      platformFee: '5% per booking',
      maxMonthlyBookings: 100,
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        csvExport: true,
        disputeSupport: false,
      },
      features: [
        'Up to 25 active item listings',
        'Priority search placement locally',
        'Automated booking & calendar sync',
        'Reduced 5% platform service fee',
      ],
    },
    {
      key: 'pro',
      name: 'Rental Studio',
      tagline: 'For local gear houses & multi-item fleets.',
      prices: { INR: 1499, USD: 19, EUR: 17, GBP: 15 },
      maxListings: null,
      platformFee: '0% on repeat renters',
      maxMonthlyBookings: null,
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        csvExport: true,
        disputeSupport: true,
      },
      features: [
        'Everything in Owner Plus',
        'Unlimited inventory & availability calendar',
        'Zero platform fee on repeat renters',
        'Dedicated dispute & payout support',
      ],
    },
  ],
};

export function formatPlanPrice(plan: PricingPlan, currency: SupportedCurrency): string {
  const amount = plan.prices[currency];
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currency);
  const symbol = meta?.symbol ?? '₹';
  if (amount === 0) return `${symbol}0 / mo`;
  return `${symbol}${amount.toLocaleString('en-IN')} / mo`;
}

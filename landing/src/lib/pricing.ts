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
  headlineMetric: string;
  subMetric: string;
  exampleByCurrency: Record<SupportedCurrency, { gross: number; net: number; fee: number; unit: string }>;
  maxListings: number | null;
  platformFee: string;
  hostKeep: string;
  capabilities: {
    escrowProtection: boolean;
    prioritySearch: boolean;
    vaultInstantPayout: boolean;
    disputeSupport: boolean;
  };
  features: string[];
}

export const PRICING_CONFIG: {
  headline: string;
  subheadline: string;
  plans: PricingPlan[];
} = {
  headline: 'Pay zero to join. Keep up to 98% of what your gear earns.',
  subheadline:
    'Rental prices vary by product, category, owner & condition. Rentlo only takes a small platform fee when a real booking settles—everything else goes straight into your Vault.',
  plans: [
    {
      key: 'starter',
      name: 'Renter & Explorer',
      tagline: 'Borrow cameras, tools, audio & outdoor gear nearby with zero subscription.',
      headlineMetric: '0% Browsing Fee',
      subMetric: 'Pay only item rate + refundable deposit',
      exampleByCurrency: {
        INR: { gross: 500, net: 500, fee: 0, unit: 'day sample' },
        USD: { gross: 15, net: 15, fee: 0, unit: 'day sample' },
        EUR: { gross: 14, net: 14, fee: 0, unit: 'day sample' },
        GBP: { gross: 12, net: 12, fee: 0, unit: 'day sample' },
      },
      maxListings: null,
      platformFee: 'Item rate + refundable deposit',
      hostKeep: '100% deposit refunded on clean return',
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        vaultInstantPayout: true,
        disputeSupport: true,
      },
      features: [
        'Free OTP & Google OAuth account',
        'Live GPS Hotspots Map & Gemini AI Planner',
        'Vice-versa QR Handover & Return Passes',
        'Live chat, typing status & WebRTC Video Meet',
      ],
    },
    {
      key: 'plus',
      name: 'Per-Day Hosting',
      tagline: 'Best for high-demand daily gear: headphones, cameras, drones & party speakers.',
      popular: true,
      headlineMetric: '2% Platform Fee',
      subMetric: 'You keep 98% of every daily rental',
      exampleByCurrency: {
        INR: { gross: 15000, net: 14700, fee: 300, unit: '10 days @ ₹1,500/d' },
        USD: { gross: 300, net: 294, fee: 6, unit: '10 days @ $30/d' },
        EUR: { gross: 280, net: 274, fee: 6, unit: '10 days @ €28/d' },
        GBP: { gross: 250, net: 245, fee: 5, unit: '10 days @ £25/d' },
      },
      maxListings: null,
      platformFee: '2% flat per day',
      hostKeep: '98% credited to Rentlo Vault',
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        vaultInstantPayout: true,
        disputeSupport: true,
      },
      features: [
        'Keep 98% — ₹15,000 booked = ₹14,700 yours',
        'Unique Item IDs (e.g. SHRI00010001) & On/Off toggle',
        'Auto-drafts + Gemini AI condition verification',
        'Withdraw to UPI, Bank, or 1:1 Gift Cards',
      ],
    },
    {
      key: 'pro',
      name: 'Per-Month Hosting',
      tagline: 'Built for laptops, studio rigs, consoles & long-term neighborhood rentals.',
      headlineMetric: '20% Platform Fee',
      subMetric: 'You keep 80% with full monthly lifecycle tracking',
      exampleByCurrency: {
        INR: { gross: 12000, net: 9600, fee: 2400, unit: '1 month @ ₹12,000/mo' },
        USD: { gross: 250, net: 200, fee: 50, unit: '1 month @ $250/mo' },
        EUR: { gross: 230, net: 184, fee: 46, unit: '1 month @ €230/mo' },
        GBP: { gross: 200, net: 160, fee: 40, unit: '1 month @ £200/mo' },
      },
      maxListings: null,
      platformFee: '20% per month',
      hostKeep: '80% credited to Rentlo Vault',
      capabilities: {
        escrowProtection: true,
        prioritySearch: true,
        vaultInstantPayout: true,
        disputeSupport: true,
      },
      features: [
        'Keep 80% — ₹12,000/mo = ₹9,600 net in Vault',
        'Custom max hosting duration & extension approvals',
        'Vault ledger with Razorpay-verified settlement',
        '+20 Eco-Points per hosted item on Leaderboard',
      ],
    },
  ],
};

export function formatPlanExample(plan: PricingPlan, currency: SupportedCurrency): string {
  const sym = SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.symbol ?? '₹';
  const ex = plan.exampleByCurrency[currency] ?? plan.exampleByCurrency.INR;
  return `${sym}${ex.net.toLocaleString('en-IN')}`;
}

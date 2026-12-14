import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Smartphone,
  Gift,
  Plus,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CardFolder } from '../components/ui/card-folder';
import { DigitSwap } from '../components/ui/card-folder-utils/digit-swap';
import { useLiveSync } from '../hooks/useLiveSync';
import { getCached, setCached } from '../lib/swrCache';

const CONTOUR_RADII = Array.from({ length: 18 }, (_, index) => 72 + index * 24);
const COUPON_BRANDS = ['Amazon', 'Flipkart', 'Zomato', 'BookMyShow'];

function VaultCardArtwork({ user, balance, totalEarned, detailsVisible }) {
  const maskedBalance = '₹ •••••';
  const revealedBalance = `₹${Number(balance || 0).toLocaleString('en-IN')}`;

  return (
    <span className="relative block h-full w-full overflow-hidden bg-[linear-gradient(135deg,#262a26_0%,#141614_55%,#0b0c0b_100%)] text-white">
      <svg aria-hidden="true" viewBox="0 0 640 404" className="absolute inset-0 h-full w-full">
        {CONTOUR_RADII.map((radius, index) => (
          <circle
            key={radius}
            cx="-20"
            cy="-28"
            r={radius}
            fill="none"
            stroke="#DBFA52"
            strokeOpacity={0.22 - index * 0.008}
            strokeWidth="1.5"
          />
        ))}
      </svg>

      <span className="absolute inset-0 bg-[radial-gradient(circle_at_78%_8%,rgba(219,250,82,0.16),transparent_36%)]" />

      <span className="absolute left-[6%] top-[10%] flex flex-col gap-1.5">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color: '#DBFA52' }}
        >
          {user?.name || 'Rentlo Member'} · Vault
        </span>
        <span style={{ color: '#FFFFFF' }}>
          <DigitSwap
            value={detailsVisible ? revealedBalance : maskedBalance}
            animationKey={detailsVisible ? 'revealed' : 'masked'}
            direction={detailsVisible ? 'up' : 'down'}
            className="text-[24px] sm:text-[26px] font-extrabold tracking-tight"
          />
        </span>
      </span>

      {/* Lime-accented Chip */}
      <span className="absolute top-[10%] right-[7%] h-[20%] w-[13%] overflow-hidden rounded-[18%] border border-black/30 bg-[linear-gradient(135deg,#DBFA52_0%,#b7d63b_50%,#e9f8b0_100%)]">
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/25" />
        <span className="absolute inset-x-0 top-1/3 h-px bg-black/25" />
        <span className="absolute inset-x-0 bottom-1/3 h-px bg-black/25" />
      </span>

      <span className="absolute bottom-[9%] left-[6%] flex items-center gap-2 text-base font-extrabold tracking-tight">
        Rentlo<span className="inline-block size-2.5 rotate-45 rounded-[2px] bg-[#DBFA52]" />
      </span>

      <span className="absolute right-[7%] bottom-[10%] flex items-end gap-4">
        <span className="flex flex-col gap-0.5 text-right">
          <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-white/45">
            Lifetime Earned
          </span>
          <span className="text-xs font-bold text-[#DBFA52] tabular-nums">
            ₹{Number(totalEarned || 0).toLocaleString('en-IN')}
          </span>
        </span>
      </span>
    </span>
  );
}

export default function Wallet() {
  const { user, updateUser } = useAuth();
  const cachedWallet = getCached('wallet');
  const [balance, setBalance] = useState(cachedWallet?.walletBalance || 0);
  const [totalEarned, setTotalEarned] = useState(cachedWallet?.totalEarned || 0);
  const [payoutMethods, setPayoutMethods] = useState(cachedWallet?.payoutMethods || {});
  const [transactions, setTransactions] = useState(cachedWallet?.transactions || []);
  const [loading, setLoading] = useState(!cachedWallet);
  const [detailsVisible, setDetailsVisible] = useState(true);

  const [actionTab, setActionTab] = useState('upi'); // 'upi' | 'bank' | 'coupon' | 'topup'
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [couponBrand, setCouponBrand] = useState('Amazon');
  const [busy, setBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  const loadWallet = async (silent = false) => {
    if (!silent && !getCached('wallet')) setLoading(true);
    try {
      const res = await api.get('/wallet');
      const d = res.data?.data || {};
      setCached('wallet', d);
      setBalance(d.walletBalance || 0);
      setTotalEarned(d.totalEarned || 0);
      setPayoutMethods(d.payoutMethods || {});
      setTransactions(d.transactions || []);
      updateUser({ walletBalance: d.walletBalance || 0 });
      if (d.payoutMethods?.upiId && !destination) {
        setDestination(d.payoutMethods.upiId);
      }
    } catch {
      // ignore
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet(Boolean(cachedWallet));
  }, []);

  useLiveSync(() => loadWallet(true), { intervalMs: 20000 });

  const handleAction = async (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    setBusy(true);
    try {
      if (actionTab === 'topup') {
        await api.post('/wallet/topup', { amount: num });
        toast.success(`₹${num} added to Rentlo Vault!`);
      } else if (actionTab === 'coupon') {
        const res = await api.post('/wallet/redeem-coupon', { amount: num, brand: couponBrand });
        toast.success(`${couponBrand} ₹${num} Gift Card redeemed! Code: ${res.data?.data?.couponCode}`);
      } else {
        const dest =
          destination.trim() ||
          (actionTab === 'bank'
            ? payoutMethods?.bankAccount?.accountNumber
            : payoutMethods?.upiId);
        await api.post('/wallet/withdraw', {
          amount: num,
          method: actionTab,
          destination: dest,
        });
        toast.success(`₹${num} withdrawal initiated via ${actionTab.toUpperCase()}!`);
      }
      setAmount('');
      loadWallet();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaction failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3 py-1 text-[11px] font-bold text-[#DBFA52]">
          <Sparkles size={12} /> Rentlo Vault
        </span>
        <h1 className="mt-2 text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111311]">
          Earnings, Payouts &amp; Coupons
        </h1>
        <p className="text-[13px] text-[#6B6E68]">
          2% fee on daily/weekly rentals · 20% fee on monthly rentals. Withdraw anytime or redeem 1:1 gift cards.
        </p>
      </div>

      {/* 1. Interactive CardFolder Sleeve */}
      <div className="rounded-[28px] bg-[#EAEBE2] border border-[#111311]/8 p-5 sm:p-8 flex flex-col items-center justify-center">
        <CardFolder
          title={user?.name || 'Rentlo Vault'}
          cardNumber="5490 8821 4096 2026"
          expiry="12/29"
          cvv="842"
          detailsVisible={detailsVisible}
          onDetailsVisibleChange={setDetailsVisible}
          card={
            <VaultCardArtwork
              user={user}
              balance={balance}
              totalEarned={totalEarned}
              detailsVisible={detailsVisible}
            />
          }
        />
        <p className="mt-3 text-[11px] font-semibold text-[#6B6E68]">
          Tap card to lift · Tap eye icon to toggle balance visibility
        </p>
      </div>

      {/* 2. Withdraw / Gift Cards / Add Money */}
      <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
        <div className="flex flex-wrap gap-1.5 rounded-full bg-[#F4F4EE] p-1 mb-4">
          {[
            { key: 'upi', label: 'Withdraw UPI', icon: Smartphone },
            { key: 'bank', label: 'Bank Transfer', icon: Landmark },
            { key: 'coupon', label: 'Gift Cards (1:1)', icon: Gift },
            { key: 'topup', label: 'Add Money', icon: Plus },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActionTab(t.key)}
                className={`flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 text-[12px] font-bold cursor-pointer ${
                  actionTab === t.key ? 'bg-[#111311] text-[#DBFA52]' : 'text-[#6B6E68]'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleAction} className="flex flex-col gap-3">
          {actionTab === 'coupon' && (
            <div className="flex flex-wrap gap-2">
              {COUPON_BRANDS.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setCouponBrand(brand)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold cursor-pointer ${
                    couponBrand === brand
                      ? 'bg-[#DBFA52] text-[#111311]'
                      : 'bg-[#F4F4EE] text-[#111311]'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount in ₹ (e.g. 200)"
              className="rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] font-bold focus:outline-none"
            />
            {(actionTab === 'upi' || actionTab === 'bank') && (
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={
                  actionTab === 'upi'
                    ? payoutMethods?.upiId || 'Enter UPI ID (e.g. name@okicici)'
                    : payoutMethods?.bankAccount?.accountNumber || 'Account No. / IFSC'
                }
                className="rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#DBFA52] py-3 text-[14px] font-extrabold text-[#111311] cursor-pointer hover:brightness-95 disabled:opacity-60"
          >
            {busy
              ? 'Processing...'
              : actionTab === 'topup'
              ? 'Add Money to Vault'
              : actionTab === 'coupon'
              ? `Redeem ${couponBrand} Gift Card (₹1 = ₹1)`
              : `Withdraw to ${actionTab.toUpperCase()}`}
          </button>
        </form>
      </div>

      {/* 3. Transaction History */}
      <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
        <h2 className="text-[18px] font-extrabold text-[#111311] mb-3">
          Transaction History
        </h2>
        {loading ? (
          <div className="text-[13px] text-[#6B6E68]">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="rounded-[18px] bg-[#F4F4EE] p-6 text-center text-[13px] text-[#6B6E68]">
            No transactions yet. Rent an item, host gear, or top up your Rentlo Vault!
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {transactions.map((tx) => {
              const isCredit = tx.direction === 'CREDIT';
              return (
                <div
                  key={tx._id}
                  className="rounded-[18px] bg-[#F4F4EE] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isCredit ? 'bg-[#DBFA52] text-[#111311]' : 'bg-[#111311] text-white'
                      }`}
                    >
                      {isCredit ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#111311] truncate">
                        {tx.title || tx.listing?.title || tx.type}
                      </div>
                      <div className="text-[11px] text-[#6B6E68] truncate">
                        {tx.methodLabel} · {new Date(tx.createdAt).toLocaleDateString()}
                      </div>
                      {tx.couponCode && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(tx.couponCode);
                            setCopiedCode(tx.couponCode);
                            setTimeout(() => setCopiedCode(''), 1800);
                          }}
                          className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#111311] cursor-pointer"
                        >
                          {copiedCode === tx.couponCode ? <Check size={10} /> : <Copy size={10} />}
                          {tx.couponCode}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`text-[15px] font-extrabold ${
                        isCredit ? 'text-[#16A34A]' : 'text-[#111311]'
                      }`}
                    >
                      {isCredit ? '+' : '-'}₹{Number(tx.netAmount).toLocaleString('en-IN')}
                    </div>
                    {tx.commissionAmount > 0 && (
                      <div className="text-[10px] text-[#6B6E68]">
                        Fee: ₹{tx.commissionAmount} ({tx.commissionRate}%)
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

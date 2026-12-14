import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DetailSkeleton } from '../../components/ui/Skeleton';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Video,
  Sparkles,
  ShieldCheck,
  Star,
  Upload,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import VideoCallModal from '../../components/chat/VideoCallModal';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [durationType, setDurationType] = useState('day'); // 'day' | 'week' | 'month'
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(tomorrowStr);

  // Renter AI Condition Check
  const [renterPhoto, setRenterPhoto] = useState('');
  const [renterNote, setRenterNote] = useState('');
  const [aiChecking, setAiChecking] = useState(false);
  const [renterReport, setRenterReport] = useState(null);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [videoCallOpen, setVideoCallOpen] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data?.data?.listing || null);
      } catch {
        setListing(null);
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const days = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)) || 1);
  }, [startDate, endDate]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!listing) {
    return (
      <div className="rounded-[24px] bg-white p-8 text-center shadow-card">
        <h2 className="text-[20px] font-bold text-[#111311]">Item not found</h2>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 rounded-full bg-[#111311] px-5 py-2 text-[13px] font-bold text-white cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    );
  }

  let rentalFee = days * listing.pricePerDay;
  if (durationType === 'week') {
    const weeks = Math.max(1, Math.ceil(days / 7));
    rentalFee = weeks * (listing.pricePerWeek || listing.pricePerDay * 6);
  } else if (durationType === 'month') {
    const months = Math.max(1, Math.ceil(days / 30));
    rentalFee = months * (listing.pricePerMonth || listing.pricePerDay * 22);
  }
  const commissionRate = durationType === 'month' ? 0.2 : 0.02;
  const serviceFee = Math.round(rentalFee * commissionRate);
  const totalAmount = rentalFee + (listing.securityDeposit || 0) + serviceFee;

  const handleRenterPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setRenterPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRenterAICheck = async (e) => {
    e.preventDefault();
    setAiChecking(true);
    try {
      const res = await api.post('/ai/check-condition', {
        imageBase64: renterPhoto || undefined,
        title: listing.title,
        description: listing.description,
        conditionNotes: renterNote || listing.conditionNotes,
        role: 'renter',
      });
      setRenterReport(res.data?.data?.report);
      toast.success('Gemini AI condition verification complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI check failed');
    } finally {
      setAiChecking(false);
    }
  };

  const isOwner = Boolean(
    user?._id && listing && (listing.owner?._id === user._id || listing.owner === user._id)
  );

  const handleChatWithOwner = async () => {
    if (!listing?.owner?._id) {
      toast.error('Owner details are unavailable for this listing.');
      return;
    }
    if (isOwner) {
      toast('This is your own hosted item.');
      return;
    }
    try {
      const res = await api.post('/chat/conversations', {
        otherUserId: listing.owner._id,
        listingId: listing._id,
      });
      const convId = res.data?.data?.conversation?._id;
      navigate(`/messages?conv=${convId}`);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Please sign in to chat with owner');
        navigate('/login');
      } else {
        toast.error(err.response?.data?.message || err.message || 'Could not start chat');
      }
    }
  };

  const handleBookAndPayRazorpay = async () => {
    setBookingLoading(true);
    try {
      const bkRes = await api.post('/bookings', {
        listingId: listing._id,
        startDate,
        endDate,
        durationType,
      });
      const booking = bkRes.data?.data?.booking;
      const orderRes = await api.post('/payments/create-order', { bookingId: booking._id });
      const { orderId, amount, currency, keyId } = orderRes.data?.data || {};

      const resolvedKeyId =
        keyId && keyId !== 'mock' ? keyId : import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (resolvedKeyId && resolvedKeyId !== 'mock' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: resolvedKeyId,
          amount,
          currency,
          name: 'Rentlo',
          description: listing.title,
          order_id: orderId,
          modal: {
            ondismiss: () => {
              toast('Payment cancelled');
            },
          },
          handler: async (response) => {
            try {
              await api.post('/payments/verify', {
                bookingId: booking._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast.success('Payment verified! QR Handover Pass generated.');
              navigate('/rentals');
            } catch (verifyErr) {
              toast.error(verifyErr.response?.data?.message || 'Payment verification failed');
            }
          },
        });
        rzp.on('payment.failed', (resp) => {
          toast.error(resp?.error?.description || 'Razorpay payment failed');
        });
        rzp.open();
      } else {
        // Test-mode Razorpay verification
        await api.post('/payments/verify', {
          bookingId: booking._id,
          razorpayOrderId: orderId,
          razorpayPaymentId: `pay_test_${Date.now()}`,
          razorpaySignature: 'test_sig',
        });
        toast.success('Razorpay payment confirmed! QR Handover Pass ready.');
        navigate('/rentals');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const handlePayWithVault = async () => {
    setBookingLoading(true);
    try {
      const bkRes = await api.post('/bookings', {
        listingId: listing._id,
        startDate,
        endDate,
        durationType,
      });
      const booking = bkRes.data?.data?.booking;
      await api.post('/payments/pay-wallet', { bookingId: booking._id });
      toast.success('Paid via Rentlo Vault! QR Handover Pass ready.');
      navigate('/rentals');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Vault payment failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const condition = renterReport || listing.aiConditionReport;

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#111311]/10 text-[#111311] cursor-pointer"
        >
          <ArrowLeft size={17} />
        </button>
        <div className="text-center min-w-0">
          <div className="text-[14px] font-bold text-[#111311] truncate">{listing.title}</div>
          <div className="text-[11px] text-[#6B6E68]">
            {listing.brand} {listing.modelName} · {listing.location?.address?.full || listing.location?.address?.city}
          </div>
        </div>
        <div className="w-10" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.95fr] items-start">
        <div className="flex flex-col gap-5">
          {/* Image */}
          <div className="relative overflow-hidden rounded-[26px] bg-[#EAEBE2] border border-[#111311]/8">
            <img src={listing.images?.[0]} alt={listing.title} className="h-64 sm:h-80 w-full object-cover" />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#111311]/90 px-3 py-1 text-[11px] font-bold text-[#DBFA52]">
                {listing.category}
              </span>
              <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#111311] flex items-center gap-1">
                <Star size={11} className="fill-[#111311]" /> {listing.avgRating || 5.0} ({listing.reviewCount || 0})
              </span>
            </div>
          </div>

          {/* Owner + Chat & Video Call */}
          <div className="rounded-[24px] bg-white border border-[#111311]/8 p-4 sm:p-5 shadow-card flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => listing.owner?._id && navigate(`/users/${listing.owner._id}`)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#DBFA52] text-[15px] font-extrabold text-[#111311]">
                {listing.owner?.name?.slice(0, 2).toUpperCase() || 'OW'}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold text-[#111311] underline decoration-[#111311]/20">
                    {listing.owner?.name}
                  </span>
                  <ShieldCheck size={15} className="text-[#16A34A]" />
                </div>
                <div className="text-[12px] text-[#6B6E68]">
                  Tap to view profile &amp; hosted items · {listing.owner?.rentalPoints || 0} pts
                </div>
              </div>
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleChatWithOwner}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-white cursor-pointer"
              >
                <MessageSquare size={14} className="text-[#DBFA52]" /> Chat
              </button>
              <button
                type="button"
                onClick={() => setVideoCallOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-4 py-2 text-[12px] font-bold text-[#111311] cursor-pointer"
              >
                <Video size={14} /> Video Meet
              </button>
            </div>
          </div>

          {/* Specs & Use Cases */}
          <div className="rounded-[24px] bg-white border border-[#111311]/8 p-5 shadow-card">
            <h2 className="text-[17px] font-extrabold text-[#111311]">About &amp; Technical Points</h2>
            <p className="mt-2 text-[13px] text-[#6B6E68] leading-relaxed">{listing.description}</p>

            {listing.technicalPoints?.length > 0 && (
              <ul className="mt-3 grid sm:grid-cols-2 gap-2 text-[12px]">
                {listing.technicalPoints.map((pt, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-[12px] bg-[#F4F4EE] px-3 py-2 font-medium">
                    <CheckCircle2 size={14} className="text-[#16A34A] shrink-0" /> {pt}
                  </li>
                ))}
              </ul>
            )}

            {listing.useCases?.length > 0 && (
              <div className="mt-4">
                <div className="text-[11px] font-bold uppercase text-[#6B6E68] mb-1.5">Used For</div>
                <div className="flex flex-wrap gap-1.5">
                  {listing.useCases.map((uc) => (
                    <span
                      key={uc}
                      className="rounded-full bg-[#E9F8B0] px-3 py-1 text-[11px] font-bold text-[#111311]"
                    >
                      {uc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Renter's Gemini AI Condition Verifier */}
          <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111311] text-[#DBFA52]">
                  <Sparkles size={15} />
                </span>
                <div>
                  <h2 className="text-[17px] font-extrabold text-[#111311]">
                    Renter AI Condition Verification
                  </h2>
                  <p className="text-[11px] text-[#6B6E68]">
                    Upload handover photo or note to verify item is good before paying
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#DBFA52] px-3 py-1 text-[11px] font-extrabold text-[#111311]">
                {condition?.score || 95}% · {condition?.verdict || 'GOOD'}
              </span>
            </div>

            {condition?.summary && (
              <p className="mt-3 text-[13px] text-[#111311] bg-[#F4F4EE] rounded-[14px] p-3">
                {condition.summary}
              </p>
            )}

            <form onSubmit={handleRenterAICheck} className="mt-4 flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4F4EE] px-4 py-2 text-[12px] font-bold text-[#111311] cursor-pointer">
                  <Upload size={13} />
                  {renterPhoto ? 'Photo Ready' : 'Upload Photo'}
                  <input type="file" accept="image/*" onChange={handleRenterPhoto} className="hidden" />
                </label>
                <input
                  type="text"
                  value={renterNote}
                  onChange={(e) => setRenterNote(e.target.value)}
                  placeholder="Inspection note (e.g. earpads clean or minor scuff)"
                  className="flex-1 rounded-full bg-[#F4F4EE] px-4 py-2 text-[12px] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiChecking}
                  className="rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
                >
                  {aiChecking ? 'Checking...' : 'Verify with AI'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Day / Week / Month Booking & Razorpay */}
        <div className="rounded-[26px] bg-white border border-[#111311]/10 p-5 shadow-card lg:sticky lg:top-6">
          <div className="flex gap-1.5 rounded-full bg-[#F4F4EE] p-1 mb-4">
            {[
              { key: 'day', label: `₹${listing.pricePerDay}/day` },
              { key: 'week', label: `₹${listing.pricePerWeek || listing.pricePerDay * 6}/wk` },
              { key: 'month', label: `₹${listing.pricePerMonth || listing.pricePerDay * 22}/mo` },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDurationType(opt.key)}
                className={`flex-1 rounded-full py-2 text-[11px] font-bold cursor-pointer ${
                  durationType === opt.key ? 'bg-[#111311] text-[#DBFA52]' : 'text-[#6B6E68]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-[16px] bg-[#F4F4EE] p-3">
              <label className="block text-[10px] font-bold uppercase text-[#6B6E68]">Pickup</label>
              <input
                type="date"
                value={startDate}
                min={todayStr}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full bg-transparent text-[13px] font-bold focus:outline-none"
              />
            </div>
            <div className="rounded-[16px] bg-[#F4F4EE] p-3">
              <label className="block text-[10px] font-bold uppercase text-[#6B6E68]">Return</label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full bg-transparent text-[13px] font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-[18px] bg-[#F4F4EE] p-4 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#6B6E68]">Rental fee ({durationType})</span>
              <span className="font-bold">₹{rentalFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6E68]">
                Platform fee ({durationType === 'month' ? '20%' : '2%'})
              </span>
              <span className="font-bold">₹{serviceFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6E68]">Refundable deposit</span>
              <span className="font-bold">₹{(listing.securityDeposit || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="border-t border-[#111311]/10 pt-2 flex justify-between text-[14px]">
              <span className="font-bold">Total via Razorpay</span>
              <span className="font-extrabold">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {isOwner ? (
            <div className="mt-5 rounded-[20px] bg-[#EAEBE2] p-4 text-center">
              <p className="text-[13px] font-extrabold text-[#111311]">
                This is your hosted item
              </p>
              <p className="mt-1 text-[11px] text-[#6B6E68]">
                Manage availability, toggle Off-Rent/Live, or view bookings on your Rentals page.
              </p>
              <button
                type="button"
                onClick={() => navigate('/rentals')}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111311] py-2.5 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
              >
                Manage in Rentals <ArrowRight size={13} />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={bookingLoading}
                onClick={handleBookAndPayRazorpay}
                className="mt-5 w-full flex items-center justify-between rounded-full bg-[#DBFA52] px-5 py-3 text-[14px] font-bold text-[#111311] shadow-sm hover:brightness-95 cursor-pointer disabled:opacity-60"
              >
                <span>{bookingLoading ? 'Processing...' : `Pay ₹${totalAmount} via Razorpay`}</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111311] text-white">
                  <ArrowRight size={15} />
                </span>
              </button>

              <button
                type="button"
                disabled={bookingLoading}
                onClick={handlePayWithVault}
                className="mt-2.5 w-full rounded-full bg-[#111311] py-2.5 text-[12px] font-bold text-[#DBFA52] cursor-pointer hover:brightness-110 disabled:opacity-60"
              >
                Or Pay from Rentlo Vault
              </button>
            </>
          )}
        </div>
      </div>

      <VideoCallModal
        isOpen={videoCallOpen}
        onClose={() => setVideoCallOpen(false)}
        roomId={`listing_${listing._id}`}
        listingTitle={listing.title}
      />
    </div>
  );
}

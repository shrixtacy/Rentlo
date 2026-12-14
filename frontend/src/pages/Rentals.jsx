import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { QrCode, ScanLine, CheckCircle2, Camera, ArrowRight, RotateCcw, Star, Package, Eye, EyeOff } from 'lucide-react';
import api from '../lib/api';
import ActiveRentalTimerCard from '../components/bookings/ActiveRentalTimerCard';

export default function Rentals() {
  const navigate = useNavigate();
  const [asRenter, setAsRenter] = useState([]);
  const [asOwner, setAsOwner] = useState([]);
  const [hostedListings, setHostedListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState('passes'); // 'passes' | 'scanner' | 'hosted'
  const [scanInput, setScanInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);

  // Review Modal
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [bkRes, lstRes] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/users/listings').catch(() => ({ data: { data: { listings: [] } } })),
      ]);
      setAsRenter(bkRes.data?.data?.asRenter || []);
      setAsOwner(bkRes.data?.data?.asOwner || []);
      setHostedListings(lstRes.data?.data?.listings || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggleVisibility = async (listing) => {
    try {
      const nextState = !listing.isPublished;
      await api.patch(`/listings/${listing._id}/visibility`, { isPublished: nextState });
      toast.success(nextState ? `${listing.itemCode || listing.title} is now LIVE for rent!` : `${listing.itemCode || listing.title} is now Off-Rent.`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update visibility');
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmScan = async (tokenValue) => {
    const token = (tokenValue || scanInput).trim();
    if (!token) {
      toast.error('Enter or scan a QR handover token.');
      return;
    }
    try {
      const res = await api.post('/bookings/scan-handover', { qrCodeToken: token });
      const bk = res.data?.data?.booking;
      toast.success(`Handover confirmed for ${bk?.listing?.title}! Timer started & points awarded.`);
      setScanInput('');
      setCameraActive(false);
      setTab('passes');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid QR token');
    }
  };

  useEffect(() => {
    if (!cameraActive) return;
    let stream = null;
    let intervalId = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) videoRef.current.srcObject = stream;
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          intervalId = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                handleConfirmScan(codes[0].rawValue);
                setCameraActive(false);
              }
            } catch {
              // ignore
            }
          }, 600);
        }
      } catch {
        toast.error('Camera unavailable — enter QR code manually below.');
        setCameraActive(false);
      }
    };
    startCamera();
    return () => {
      if (intervalId) clearInterval(intervalId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraActive]);

  const handleMarkReturned = async (booking) => {
    try {
      await api.patch(`/bookings/${booking._id}/status`, { status: 'RETURNED' });
      toast.success('Item returned! Please leave a rating.');
      setReviewBooking(booking);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update return status');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewBooking) return;
    try {
      await api.post('/reviews', {
        bookingId: reviewBooking._id,
        targetType: 'LISTING',
        targetId: reviewBooking.listing?._id,
        rating,
        comment,
      });
      toast.success('Review submitted & bonus points awarded!');
      setReviewBooking(null);
      setComment('');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  const allBookings = [...asRenter, ...asOwner];
  const awaitingHandover = allBookings.filter((b) => b.status === 'CONFIRMED' && b.qrCodeToken);

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111311]">
            Rentals &amp; QR Handover
          </h1>
          <p className="text-[13px] text-[#6B6E68]">
            In-person exchange: scan the QR pass at pickup to start the rental timer &amp; earn points.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#111311]/10 p-1">
          <button
            type="button"
            onClick={() => setTab('passes')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold cursor-pointer ${
              tab === 'passes' ? 'bg-[#111311] text-white' : 'text-[#6B6E68]'
            }`}
          >
            <QrCode size={14} /> Passes ({allBookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('scanner')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold cursor-pointer ${
              tab === 'scanner' ? 'bg-[#111311] text-white' : 'text-[#6B6E68]'
            }`}
          >
            <ScanLine size={14} /> Scanner
          </button>
          <button
            type="button"
            onClick={() => setTab('hosted')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold cursor-pointer ${
              tab === 'hosted' ? 'bg-[#111311] text-white' : 'text-[#6B6E68]'
            }`}
          >
            <Package size={14} /> Hosted ({hostedListings.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[24px] bg-white p-8 text-center text-[#6B6E68]">Loading bookings...</div>
      ) : tab === 'hosted' ? (
        <div className="flex flex-col gap-3">
          {hostedListings.length === 0 ? (
            <div className="rounded-[26px] bg-white border border-[#111311]/8 p-8 text-center shadow-card">
              <h2 className="text-[20px] font-extrabold text-[#111311]">No hosted items yet</h2>
              <button
                type="button"
                onClick={() => navigate('/listings/create')}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#DBFA52] px-5 py-2.5 text-[13px] font-bold text-[#111311] cursor-pointer"
              >
                + Host an item
              </button>
            </div>
          ) : (
            hostedListings.map((item) => {
              const activeBk = asOwner.find(
                (b) =>
                  (b.listing?._id || b.listing) === item._id &&
                  ['CONFIRMED', 'ACTIVE'].includes(b.status)
              );
              const isRented = item.status === 'RENTED' || Boolean(activeBk);
              return (
                <div
                  key={item._id}
                  className="rounded-[24px] bg-white border border-[#111311]/8 p-4 shadow-card flex flex-wrap items-center justify-between gap-3"
                >
                  <div
                    onClick={() => navigate(`/listings/${item._id}`)}
                    className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                  >
                    <img
                      src={item.images?.[0]}
                      alt={item.title}
                      className="h-14 w-14 rounded-[14px] object-cover shrink-0 bg-[#F4F4EE]"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.itemCode && (
                          <span className="rounded-full bg-[#111311] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#DBFA52]">
                            {item.itemCode}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            isRented
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : item.isPublished
                              ? 'bg-[#E9F8B0] text-[#111311]'
                              : 'bg-[#F4F4EE] text-[#6B6E68]'
                          }`}
                        >
                          {isRented ? 'Rented Out' : item.isPublished ? 'Live for Rent' : 'Off-Rent'}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-bold text-[#111311] truncate mt-1">
                        {item.title}
                      </h3>
                      <div className="text-[11px] text-[#6B6E68]">
                        {item.pricingModel === 'month'
                          ? `₹${item.pricePerMonth}/month`
                          : `₹${item.pricePerDay}/day`}{' '}
                        · Hosted for {item.maxHostDays || 30}d
                        {activeBk?.returnDueAt && (
                          <span className="ml-2 font-bold text-[#111311]">
                            · Returns {new Date(activeBk.returnDueAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isRented}
                    onClick={() => handleToggleVisibility(item)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold cursor-pointer disabled:opacity-50 ${
                      item.isPublished
                        ? 'bg-[#111311] text-white'
                        : 'bg-[#DBFA52] text-[#111311]'
                    }`}
                  >
                    {item.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                    {isRented ? 'Currently Rented' : item.isPublished ? 'Turn Off' : 'Put Up for Rent'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : tab === 'passes' ? (
        allBookings.length === 0 ? (
          <div className="rounded-[26px] bg-white border border-[#111311]/8 p-8 text-center shadow-card">
            <h2 className="text-[20px] font-extrabold text-[#111311]">No rentals yet</h2>
            <p className="mt-1 text-[13px] text-[#6B6E68]">
              Book any item with Razorpay to generate your QR Handover Pass.
            </p>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#DBFA52] px-5 py-2.5 text-[13px] font-bold text-[#111311] cursor-pointer"
            >
              Browse gear <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {allBookings.map((bk) => {
              if (bk.status === 'ACTIVE') {
                return (
                  <div key={bk._id} className="flex flex-col gap-2">
                    <ActiveRentalTimerCard booking={bk} />
                    <button
                      type="button"
                      onClick={() => handleMarkReturned(bk)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#111311]/12 py-2.5 text-[12px] font-bold text-[#111311] cursor-pointer"
                    >
                      <RotateCcw size={13} /> Mark Returned &amp; Rate Item
                    </button>
                  </div>
                );
              }

              if (bk.status === 'RETURNED' || bk.status === 'COMPLETED') {
                return (
                  <div key={bk._id} className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F8B0] px-3 py-1 text-[11px] font-bold text-[#111311]">
                      <CheckCircle2 size={12} /> {bk.status} · Deposit Settled
                    </span>
                    <h3 className="mt-3 text-[18px] font-bold text-[#111311]">{bk.listing?.title}</h3>
                    <button
                      type="button"
                      onClick={() => setReviewBooking(bk)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
                    >
                      <Star size={12} /> Leave a Review
                    </button>
                  </div>
                );
              }

              return (
                <div key={bk._id} className="rounded-[28px] bg-[#111311] p-5 text-white shadow-pill flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="rounded-full bg-[#DBFA52] px-3 py-1 font-extrabold text-[#111311]">
                        QR Handover Pass
                      </span>
                      <span className="font-mono text-white/70">{bk.qrCodeToken || bk._id.slice(-6)}</span>
                    </div>
                    <h3 className="mt-3 text-[20px] font-extrabold">{bk.listing?.title}</h3>
                    <p className="text-[12px] text-white/70 mt-1">
                      Total Paid: ₹{bk.totalAmount} · {bk.totalDays} days ({bk.durationType})
                    </p>
                    {bk.qrCodeToken && (
                      <div className="mt-4 rounded-[20px] bg-white p-5 flex flex-col items-center">
                        <QRCodeSVG value={bk.qrCodeToken} size={140} />
                        <div className="mt-2 font-mono text-[12px] font-bold text-[#111311]">
                          {bk.qrCodeToken}
                        </div>
                      </div>
                    )}
                  </div>
                  {bk.qrCodeToken && (
                    <button
                      type="button"
                      onClick={() => handleConfirmScan(bk.qrCodeToken)}
                      className="mt-4 w-full flex items-center justify-between rounded-full bg-[#DBFA52] px-4 py-2.5 text-[13px] font-extrabold text-[#111311] cursor-pointer"
                    >
                      <span>Scan / Confirm Handover</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
            <h2 className="text-[20px] font-extrabold text-[#111311]">Scan Handover QR Code</h2>
            <p className="mt-1 text-[13px] text-[#6B6E68]">
              Scan the QR code on the other person&apos;s phone to confirm in-person item handover.
            </p>
            <div className="mt-4 rounded-[20px] bg-[#111311] p-4 text-center text-white">
              {cameraActive ? (
                <div>
                  <video ref={videoRef} autoPlay playsInline className="w-full h-56 object-cover rounded-[14px]" />
                  <button
                    type="button"
                    onClick={() => setCameraActive(false)}
                    className="mt-3 rounded-full bg-white/15 px-4 py-1.5 text-[12px] font-bold cursor-pointer"
                  >
                    Stop Camera
                  </button>
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center">
                  <Camera size={26} className="text-[#DBFA52]" />
                  <button
                    type="button"
                    onClick={() => setCameraActive(true)}
                    className="mt-3 rounded-full bg-[#DBFA52] px-5 py-2 text-[12px] font-extrabold text-[#111311] cursor-pointer"
                  >
                    Open Camera Scanner
                  </button>
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmScan(scanInput);
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Or enter QR token (RNT-...)"
                className="flex-1 rounded-full bg-[#F4F4EE] px-4 py-2.5 text-[13px] font-mono focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#111311] px-5 py-2.5 text-[13px] font-bold text-white cursor-pointer"
              >
                Confirm
              </button>
            </form>
          </div>

          <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
            <h3 className="text-[18px] font-extrabold text-[#111311]">
              Pending Handovers ({awaitingHandover.length})
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              {awaitingHandover.map((bk) => (
                <div key={bk._id} className="rounded-[18px] bg-[#F4F4EE] p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-bold">{bk.qrCodeToken}</div>
                    <div className="text-[14px] font-bold truncate">{bk.listing?.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleConfirmScan(bk.qrCodeToken)}
                    className="shrink-0 rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
                  >
                    Scan &amp; Confirm
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Rating & Feedback Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111311]/55 backdrop-blur-sm p-4">
          <form onSubmit={handleSubmitReview} className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-extrabold text-[#111311]">Rate your rental</h3>
            <p className="text-[12px] text-[#6B6E68] mt-1">{reviewBooking.listing?.title}</p>
            <div className="mt-4 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`h-10 w-10 rounded-full font-bold cursor-pointer ${
                    n <= rating ? 'bg-[#DBFA52] text-[#111311]' : 'bg-[#F4F4EE] text-[#6B6E68]'
                  }`}
                >
                  {n}★
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the item condition and handover?"
              className="mt-4 w-full rounded-[16px] bg-[#F4F4EE] p-3 text-[13px] focus:outline-none"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="flex-1 rounded-full border border-[#111311]/15 py-2.5 text-[13px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-[#111311] py-2.5 text-[13px] font-bold text-[#DBFA52] cursor-pointer"
              >
                Submit Rating
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

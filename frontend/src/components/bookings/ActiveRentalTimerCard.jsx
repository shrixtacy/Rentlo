import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Clock, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';

function formatCountdown(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs, expired: diff === 0 };
}

export default function ActiveRentalTimerCard({ booking }) {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(() =>
    booking?.returnDueAt ? formatCountdown(booking.returnDueAt) : null
  );

  useEffect(() => {
    if (!booking?.returnDueAt || booking.status !== 'ACTIVE') return;
    setCountdown(formatCountdown(booking.returnDueAt));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(booking.returnDueAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [booking?.returnDueAt, booking?.status]);

  if (!booking) return null;

  const isActive = booking.status === 'ACTIVE';

  return (
    <div className="rounded-[26px] bg-[#111311] p-5 text-white shadow-pill">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-3 py-1 text-[11px] font-extrabold text-[#111311]">
          {isActive ? '● Active Rental Timer' : '● Ready for Pickup'}
        </span>
        <span className="text-[12px] font-medium text-white/70">
          {new Date(booking.startDate).toLocaleDateString()} → {new Date(booking.endDate).toLocaleDateString()}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight leading-tight truncate">
            {booking.listing?.title}
          </h3>
          <p className="mt-1 text-[12px] text-white/70">
            Owner: {booking.owner?.name || booking.listing?.owner?.name || 'Verified Owner'} · Paid ₹{booking.totalAmount || booking.tokenPaid}
          </p>
        </div>
        <img
          src={booking.listing?.images?.[0]}
          alt={booking.listing?.title}
          className="h-14 w-14 rounded-[16px] object-cover shrink-0 border border-white/15"
        />
      </div>

      {isActive && countdown ? (
        <div className="mt-4 rounded-[18px] bg-white/8 border border-white/10 p-3.5">
          <div className="flex items-center justify-between text-[11px] text-white/70 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-[#DBFA52]">
              <Clock size={12} /> Time remaining until return
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={11} /> {booking.totalDays || booking.days}d rental
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { val: countdown.days, label: 'DAYS' },
              { val: countdown.hours, label: 'HRS' },
              { val: countdown.mins, label: 'MIN' },
              { val: countdown.secs, label: 'SEC' },
            ].map((unit) => (
              <div key={unit.label} className="rounded-[12px] bg-[#1B1E1B] py-2">
                <div className="text-[20px] font-extrabold text-[#DBFA52] tabular-nums">
                  {String(unit.val).padStart(2, '0')}
                </div>
                <div className="text-[9px] font-bold tracking-wider text-white/60">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-[18px] bg-white/8 border border-white/10 p-3.5">
          <div className="flex items-center gap-2.5 text-[12px]">
            <CheckCircle2 size={18} className="text-[#DBFA52] shrink-0" />
            <span>
              Show QR Pass <strong className="text-[#DBFA52]">{booking.qrCodeToken}</strong> to the owner at pickup to start your rental timer.
            </span>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/rentals')}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#DBFA52] px-4 py-2.5 text-[13px] font-bold text-[#111311] cursor-pointer hover:brightness-95"
        >
          <QrCode size={15} />
          <span>{isActive ? 'View Rental & Return' : 'Open QR Handover Pass'}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(`/listings/${booking.listingId}`)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

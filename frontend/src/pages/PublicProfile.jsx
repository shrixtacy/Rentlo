import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import api from '../lib/api';
import AdmitOneTicket from '../components/ui/admit-one-ticket';

export default function PublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/users/${id}/public`)
      .then((res) => {
        setProfile(res.data?.data?.user || null);
        setListings(res.data?.data?.listings || []);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="rounded-[24px] bg-white p-8 text-center text-[#6B6E68]">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="rounded-[24px] bg-white p-8 text-center">
        <h2 className="text-[20px] font-bold text-[#111311]">User not found</h2>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 rounded-full bg-[#111311] px-5 py-2 text-[13px] font-bold text-white cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  const isImageAvatar =
    typeof profile.avatar === 'string' &&
    (profile.avatar.startsWith('http') || profile.avatar.startsWith('data:'));

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5 pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#111311]/10 cursor-pointer"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-[20px] font-extrabold text-[#111311]">Host Profile</h1>
      </div>

      {/* Public Profile Ticket Card (No confidential payment/email/phone details) */}
      <div className="flex flex-col items-center justify-center">
        <AdmitOneTicket
          name={profile.name}
          avatar={profile.avatar}
          email={profile.userCode ? `ID: ${profile.userCode}` : 'Verified Rentlo Member'}
          verified={profile.kycStatus === 'VERIFIED'}
          points={profile.rentalPoints || 0}
          rating={profile.avgRating || 5.0}
          address={
            [profile.address?.full, profile.address?.city, profile.address?.state]
              .filter(Boolean)
              .join(', ') || 'Local Member'
          }
          stubText="RENTLO."
          watermark="2026"
        />
      </div>

      {profile.bio && (
        <div className="rounded-[22px] bg-white border border-[#111311]/8 p-4 shadow-card">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B6E68] mb-1">
            About
          </p>
          <p className="text-[13px] text-[#111311] leading-relaxed">{profile.bio}</p>
        </div>
      )}

      {/* All Hosted Items (Up for Rent, Taken/Rented, or Rental Off) */}
      <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card min-w-0 overflow-hidden">
        <h3 className="text-[18px] font-extrabold text-[#111311] flex items-center gap-2 mb-4">
          <Package size={17} /> Hosted Items ({listings.length})
        </h3>

        {listings.length === 0 ? (
          <div className="text-[13px] text-[#6B6E68]">No items hosted yet.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 min-w-0">
            {listings.map((item) => {
              const isRented = item.status === 'RENTED';
              const isLive = item.status === 'AVAILABLE' && item.isPublished;
              const badge = isRented
                ? { label: 'Taken / Currently Rented', cls: 'bg-[#111311] text-[#DBFA52]' }
                : isLive
                ? { label: 'Up for Rent', cls: 'bg-[#DBFA52] text-[#111311]' }
                : { label: 'Rental Off', cls: 'bg-[#EAEBE2] text-[#6B6E68]' };

              return (
                <div
                  key={item._id}
                  onClick={() => navigate(`/listings/${item._id}`)}
                  className="w-full min-w-0 overflow-hidden rounded-[20px] bg-[#F4F4EE] p-3.5 flex items-center gap-3 cursor-pointer hover:bg-[#EAEBE2]"
                >
                  <img
                    src={item.images?.[0]}
                    alt={item.title}
                    className="h-16 w-16 rounded-[14px] object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {item.itemCode && (
                        <span className="font-mono text-[10px] font-bold text-[#6B6E68]">
                          {item.itemCode}
                        </span>
                      )}
                    </div>
                    <div className="text-[14px] font-bold text-[#111311] truncate">{item.title}</div>
                    <div className="text-[12px] font-bold text-[#6B6E68]">
                      ₹{item.pricePerDay}/day
                    </div>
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

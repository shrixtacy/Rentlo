import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Crown, Star, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { ListSkeleton } from '../components/ui/Skeleton';
import { useLiveSync } from '../hooks/useLiveSync';
import { getCached, setCached } from '../lib/swrCache';

function PodiumAvatar({ person, ringClass }) {
  const isImage =
    typeof person?.avatar === 'string' &&
    (person.avatar.startsWith('http') || person.avatar.startsWith('data:'));
  if (isImage) {
    return (
      <img
        src={person.avatar}
        alt={person.name}
        className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full object-cover border-3 ${ringClass} shadow-md`}
      />
    );
  }
  return (
    <span
      className={`inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[#111311] text-[16px] font-extrabold text-[#DBFA52] border-4 ${ringClass} shadow-md`}
    >
      {person?.name?.slice(0, 2).toUpperCase() || 'U'}
    </span>
  );
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const cachedLb = getCached('leaderboard');
  const [leaders, setLeaders] = useState(cachedLb || []);
  const [loading, setLoading] = useState(!cachedLb);

  const loadLeaderboard = async (silent = false) => {
    if (!silent && !getCached('leaderboard')) setLoading(true);
    try {
      const res = await api.get('/users/leaderboard');
      const list = res.data?.data?.leaderboard || [];
      setCached('leaderboard', list);
      setLeaders(list);
    } catch {
      // ignore
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard(Boolean(cachedLb));
  }, []);

  useLiveSync(() => loadLeaderboard(true), { intervalMs: 20000 });

  const top1 = leaders[0];
  const top2 = leaders[1];
  const top3 = leaders[2];

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5 pb-10">
      <div className="rounded-[28px] bg-[#111311] p-5 sm:p-6 text-white shadow-pill">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-3 py-1 text-[11px] font-extrabold text-[#111311]">
          <Trophy size={12} /> Neighborhood Leaderboard
        </span>
        <h1 className="mt-3 text-[26px] sm:text-[34px] font-extrabold tracking-tight">
          Top Lenders Around You
        </h1>
        <p className="mt-1 text-[12px] sm:text-[13px] text-white/75">
          +10 pts welcome · +20 pts per hosted item · +5 pts per rental &amp; 7-day active streak.
        </p>
      </div>

      {loading ? (
        <ListSkeleton count={5} />
      ) : (
        <>
          {/* 1-2-3 Podium: #2 Left, #1 Center (Golden), #3 Right */}
          {leaders.length >= 1 && (
            <div className="rounded-[28px] bg-white border border-[#111311]/8 px-3 pt-6 pb-0 shadow-card overflow-hidden">
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-4 max-w-xl mx-auto">
                {/* #2 Left */}
                <div className="flex flex-col items-center">
                  {top2 && (
                    <>
                      <div className="flex flex-col items-center text-center mb-2.5 px-1">
                        <PodiumAvatar person={top2} ringClass="border-[#CBD5E1]" />
                        <div className="mt-2 text-[12px] sm:text-[13px] font-extrabold text-[#111311] truncate max-w-[95px] sm:max-w-[130px]">
                          {top2.name}
                        </div>
                        <div className="text-[10px] font-bold text-[#6B6E68]">
                          {top2.rentalPoints || 0} pts · {top2.itemsLentCount || 0} lent
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/explore')}
                        className="w-full h-24 sm:h-28 rounded-t-[20px] bg-[#E2E8F0] text-[#111311] flex flex-col items-center justify-center shadow-inner cursor-pointer hover:brightness-95"
                      >
                        <span className="text-[26px] font-black">2</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                          Silver
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {/* #1 Center (Golden) */}
                <div className="flex flex-col items-center">
                  {top1 && (
                    <>
                      <div className="flex flex-col items-center text-center mb-2.5 px-1">
                        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#FEF08A] px-2 py-0.5 text-[10px] font-extrabold text-[#854D0E]">
                          <Crown size={11} /> #1
                        </span>
                        <PodiumAvatar person={top1} ringClass="border-[#FACC15]" />
                        <div className="mt-2 text-[13px] sm:text-[14px] font-extrabold text-[#111311] truncate max-w-[100px] sm:max-w-[140px]">
                          {top1.name}
                        </div>
                        <div className="text-[11px] font-bold text-[#854D0E]">
                          {top1.rentalPoints || 0} pts · {top1.itemsLentCount || 0} lent
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/explore')}
                        className="w-full h-36 sm:h-40 rounded-t-[22px] bg-gradient-to-b from-[#FDE047] via-[#FACC15] to-[#EAB308] text-[#422006] flex flex-col items-center justify-center shadow-md cursor-pointer hover:brightness-95"
                      >
                        <span className="text-[34px] font-black leading-none">1</span>
                        <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider">
                          Gold Lender
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {/* #3 Right */}
                <div className="flex flex-col items-center">
                  {top3 && (
                    <>
                      <div className="flex flex-col items-center text-center mb-2.5 px-1">
                        <PodiumAvatar person={top3} ringClass="border-[#D97706]" />
                        <div className="mt-2 text-[12px] sm:text-[13px] font-extrabold text-[#111311] truncate max-w-[95px] sm:max-w-[130px]">
                          {top3.name}
                        </div>
                        <div className="text-[10px] font-bold text-[#6B6E68]">
                          {top3.rentalPoints || 0} pts · {top3.itemsLentCount || 0} lent
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/explore')}
                        className="w-full h-20 sm:h-24 rounded-t-[20px] bg-[#111311] text-[#DBFA52] flex flex-col items-center justify-center cursor-pointer hover:brightness-110"
                      >
                        <span className="text-[24px] font-black">3</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                          Bronze
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Full Ranked List */}
          <div className="flex flex-col gap-3">
            {leaders.map((person, idx) => (
              <div
                key={person._id}
                onClick={() => navigate(`/users/${person._id}`)}
                className="rounded-[22px] bg-white border border-[#111311]/8 p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold text-[14px] ${
                      idx === 0
                        ? 'bg-[#DBFA52] text-[#111311]'
                        : idx === 1
                        ? 'bg-[#111311] text-[#DBFA52]'
                        : 'bg-[#F4F4EE] text-[#111311]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[15px] font-extrabold text-[#111311] truncate">
                          {person.name}
                        </span>
                        {person.kycStatus === 'VERIFIED' && (
                          <ShieldCheck size={14} className="text-[#16A34A] shrink-0" />
                        )}
                      </div>
                      <div className="text-[12px] text-[#6B6E68] flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin size={11} /> {person.address?.city || 'Nearby'}
                        </span>
                        <span>·</span>
                        <span>{person.itemsLentCount || 0} items lent</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#111311]">
                          <Star size={11} className="fill-[#111311]" /> {person.avgRating || 5.0}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-full bg-[#111311] px-3 py-1.5 text-[12px] font-extrabold text-[#DBFA52]">
                      {person.rentalPoints || 0} pts
                    </span>
                    <ArrowRight size={15} className="text-[#6B6E68]" />
                  </div>
                </div>
              ))}
            </div>
        </>
      )}
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import {
  Sparkles,
  Search,
  ShieldCheck,
  MapPin,
  Star,
  Trophy,
  Plus,
  QrCode,
  ArrowRight,
  Flame,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import NearbyRentalsMap from '../components/map/NearbyRentalsMap';
import OnboardingTutorial from '../components/onboarding/OnboardingTutorial';
import AskRentloAIModal from '../components/ai/AskRentloAIModal';
import ActiveRentalTimerCard from '../components/bookings/ActiveRentalTimerCard';
import { useLiveSync } from '../hooks/useLiveSync';
import { getCached, setCached } from '../lib/swrCache';

const CATEGORY_TILES = [
  { key: 'all', label: 'All', emoji: '✨' },
  { key: 'headphones', label: 'Audio', emoji: '🎧' },
  { key: 'cameras', label: 'Cameras', emoji: '📷' },
  { key: 'party', label: 'Party', emoji: '🎉' },
  { key: 'tools', label: 'Tools', emoji: '🔧' },
  { key: 'camping', label: 'Camping', emoji: '⛺' },
  { key: 'electronics', label: 'Tech', emoji: '💻' },
  { key: 'bikes', label: 'Bikes', emoji: '🚲' },
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const cachedHome = getCached('home');
  const [listings, setListings] = useState(cachedHome?.listings || []);
  const [hotspots, setHotspots] = useState(cachedHome?.hotspots || []);
  const [bookings, setBookings] = useState(cachedHome?.bookings || []);
  const [leaderboard, setLeaderboard] = useState(cachedHome?.leaderboard || []);
  const [loading, setLoading] = useState(!cachedHome);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadHomeData = async (silent = false) => {
    if (!silent && !getCached('home')) setLoading(true);
    try {
      const [listingsRes, hotspotsRes, bookingsRes, lbRes] = await Promise.all([
        api.get('/listings?limit=30'),
        api.get('/listings/hotspots').catch(() => ({ data: { data: { hotspots: [] } } })),
        api.get('/bookings/my').catch(() => ({ data: { data: { asRenter: [] } } })),
        api.get('/users/leaderboard').catch(() => ({ data: { data: { leaderboard: [] } } })),
      ]);
      const next = {
        listings: listingsRes.data?.data?.listings || [],
        hotspots: hotspotsRes.data?.data?.hotspots || [],
        bookings: bookingsRes.data?.data?.asRenter || [],
        leaderboard: lbRes.data?.data?.leaderboard || [],
      };
      setCached('home', next);
      setListings(next.listings);
      setHotspots(next.hotspots);
      setBookings(next.bookings);
      setLeaderboard(next.leaderboard);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData(Boolean(cachedHome));
  }, []);

  useLiveSync(() => loadHomeData(true), { intervalMs: 15000 });

  const featuredBooking = useMemo(
    () =>
      bookings.find((b) => b.status === 'ACTIVE') ||
      bookings.find((b) => b.status === 'CONFIRMED') ||
      null,
    [bookings]
  );

  const otherListings = useMemo(() => {
    if (!user?._id) return listings;
    return listings.filter((item) => (item.owner?._id || item.owner) !== user._id);
  }, [listings, user?._id]);

  const filteredListings = useMemo(() => {
    return otherListings.filter((item) => {
      if (activeFilter !== 'all' && item.category !== activeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title?.toLowerCase().includes(q) ||
          item.brand?.toLowerCase().includes(q) ||
          item.location?.address?.city?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [otherListings, activeFilter, searchQuery]);

  const quickActions = [
    {
      tourId: 'host-item',
      label: 'Host Item',
      sub: 'List & earn',
      icon: Plus,
      cardClass: 'bg-[#111311] text-white border-[#111311]',
      subClass: 'text-white/70',
      iconBg: 'bg-[#DBFA52] text-[#111311]',
      onClick: () => navigate('/listings/create'),
    },
    {
      tourId: 'scan-qr',
      label: 'Scan QR',
      sub: 'Handover',
      icon: QrCode,
      cardClass: 'bg-white text-[#111311] border-[#111311]/8',
      subClass: 'text-[#6B6E68]',
      iconBg: 'bg-[#111311] text-[#DBFA52]',
      onClick: () => navigate('/rentals'),
    },
    {
      tourId: 'leaderboard',
      label: 'Leaderboard',
      sub: 'Top lenders',
      icon: Trophy,
      cardClass: 'bg-white text-[#111311] border-[#111311]/8',
      subClass: 'text-[#6B6E68]',
      iconBg: 'bg-[#F4F4EE] text-[#111311]',
      onClick: () => navigate('/leaderboard'),
    },
  ];

  return (
    <div className="flex flex-col gap-5 pb-8 min-w-0">
      <OnboardingTutorial />
      {/* 1. Sticky-feel Search + Gemini AI Pill Bar (Swiggy/Blinkit style) */}
      <div className="flex items-center gap-2 min-w-0">
        <div
          data-tour="search-bar"
          className="flex-1 min-w-0 flex items-center gap-2.5 rounded-full bg-white border border-[#111311]/10 px-4 py-2.5 shadow-sm"
        >
          <Search size={17} className="text-[#6B6E68] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headphones, cameras, tools..."
            className="w-full min-w-0 bg-transparent text-[13px] sm:text-[14px] font-medium text-[#111311] placeholder:text-[#6B6E68] focus:outline-none"
          />
        </div>
        <button
          type="button"
          data-tour="ask-ai"
          onClick={() => setAiModalOpen(true)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-4 py-2.5 text-[12px] font-extrabold text-[#DBFA52] shadow-sm active:scale-95 transition-transform cursor-pointer"
        >
          <Sparkles size={14} />
          <span>Rentlo AI</span>
        </button>
      </div>

      {/* 2. Active Rental Countdown Timer / Pending QR Pass */}
      {featuredBooking && <ActiveRentalTimerCard booking={featuredBooking} />}

      {/* 3. Fluid 3-Action Quick Dock */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {quickActions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              type="button"
              data-tour={act.tourId}
              onClick={act.onClick}
              className={`rounded-[20px] border p-3 sm:p-3.5 shadow-card flex flex-col items-center text-center active:scale-95 transition-transform cursor-pointer min-w-0 ${act.cardClass}`}
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${act.iconBg}`}
              >
                <Icon size={19} />
              </span>
              <span className="mt-2 text-[12px] sm:text-[13px] font-extrabold truncate w-full">
                {act.label}
              </span>
              <span className={`text-[10px] truncate w-full hidden sm:block ${act.subClass}`}>
                {act.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Fluid Category Icon Rail */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {CATEGORY_TILES.map((cat) => {
          const active = activeFilter === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveFilter(cat.key)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold transition-all active:scale-95 cursor-pointer ${
                active
                  ? 'bg-[#111311] text-[#DBFA52] shadow-sm'
                  : 'bg-white text-[#111311] border border-[#111311]/8'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5. Blinkit-Style Horizontal "Instant Pickup Near You" Rail */}
      {filteredListings.length > 0 && (
        <div className="min-w-0">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#111311] flex items-center gap-1.5">
              <Flame size={16} className="text-[#111311]" /> Quick Rent Near You
            </h2>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="text-[12px] font-bold text-[#111311] cursor-pointer"
            >
              See all →
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {filteredListings.slice(0, 6).map((item) => (
              <div
                key={`rail-${item._id}`}
                onClick={() => navigate(`/listings/${item._id}`)}
                className="w-[172px] sm:w-[196px] shrink-0 rounded-[22px] bg-white border border-[#111311]/8 overflow-hidden shadow-card active:scale-[0.98] transition-transform cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-28 bg-[#EAEBE2]">
                  <img
                    src={item.images?.[0]}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-[#111311]/85 px-2 py-0.5 text-[10px] font-bold text-[#DBFA52]">
                    AI {item.aiConditionReport?.score || 95}%
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[13px] font-bold text-[#111311] line-clamp-2 leading-snug">
                      {item.title}
                    </div>
                    <div className="mt-1 text-[10px] text-[#6B6E68] truncate flex items-center gap-1">
                      <MapPin size={10} /> {item.location?.address?.city || 'Nearby'}
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[14px] font-extrabold text-[#111311]">
                      ₹{item.pricePerDay}
                      <span className="text-[10px] font-normal text-[#6B6E68]">/d</span>
                    </span>
                    <span className="rounded-full bg-[#DBFA52] px-2.5 py-1 text-[10px] font-extrabold text-[#111311]">
                      Rent
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Live Rentals & Hotspots Map */}
      <div data-tour="live-map">
        <NearbyRentalsMap listings={otherListings} hotspots={hotspots} />
      </div>

      {/* 7. All Gear Nearby Grid */}
      <div className="min-w-0">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#111311]">
            {loading ? 'Loading gear...' : `All gear nearby (${filteredListings.length})`}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="text-[12px] font-bold text-[#111311] cursor-pointer"
          >
            Explore →
          </button>
        </div>

        {loading ? (
          <CardGridSkeleton count={4} />
        ) : (
        <div className="grid gap-3 md:grid-cols-2 min-w-0">
          {filteredListings.map((item) => (
            <div
              key={item._id}
              onClick={() => navigate(`/listings/${item._id}`)}
              className="w-full min-w-0 overflow-hidden rounded-[22px] bg-white border border-[#111311]/8 p-4 shadow-card cursor-pointer active:scale-[0.99] transition-transform flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2.5 min-w-0">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img
                    src={item.images?.[0]}
                    alt={item.title}
                    className="h-14 w-14 rounded-[14px] object-cover shrink-0 bg-[#F4F4EE]"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#111311] truncate">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[#6B6E68] truncate">
                      {item.location?.address?.full || item.location?.address?.city || 'Nearby'}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[16px] sm:text-[18px] font-extrabold text-[#111311]">
                    ₹{item.pricePerDay}
                  </div>
                  <div className="text-[10px] text-[#6B6E68]">/ day</div>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#111311]/6 flex items-center justify-between gap-2 text-[12px] min-w-0">
                <div className="flex items-center gap-2 text-[#6B6E68] min-w-0 truncate">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111311] shrink-0">
                    <ShieldCheck size={13} className="text-[#16A34A]" />
                    AI {item.aiConditionReport?.score || 95}%
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    <Star size={11} className="fill-[#111311] text-[#111311]" /> {item.avgRating || 5.0}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-[#111311] shrink-0">
                  Rent <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* 8. Top Lenders Strip */}
      {leaderboard.length > 0 && (
        <div className="rounded-[24px] bg-[#111311] p-4 sm:p-5 text-white shadow-pill min-w-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy size={16} className="text-[#DBFA52]" />
              <h2 className="text-[15px] font-extrabold">Top Lenders Around You</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/leaderboard')}
              className="text-[12px] font-bold text-[#DBFA52] cursor-pointer"
            >
              View all →
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {leaderboard.slice(0, 3).map((person, idx) => (
              <div
                key={person._id}
                onClick={() => navigate('/leaderboard')}
                className="rounded-[16px] bg-white/8 border border-white/10 p-3 flex items-center justify-between gap-2 cursor-pointer min-w-0"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#DBFA52]">#{idx + 1} Lender</div>
                  <div className="text-[13px] font-bold truncate">{person.name}</div>
                  <div className="text-[11px] text-white/60">{person.itemsLentCount || 0} lent</div>
                </div>
                <span className="rounded-full bg-[#DBFA52] px-2.5 py-1 text-[11px] font-extrabold text-[#111311] shrink-0">
                  {person.rentalPoints || 0} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AskRentloAIModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </div>
  );
}

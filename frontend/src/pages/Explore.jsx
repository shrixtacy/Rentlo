import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, ShieldCheck, MapPin, Star } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import AskRentloAIModal from '../components/ai/AskRentloAIModal';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { useLiveSync } from '../hooks/useLiveSync';
import { getCached, setCached } from '../lib/swrCache';

const CATEGORIES = [
  { key: '', label: 'All' },
  { key: 'headphones', label: 'Headphones' },
  { key: 'cameras', label: 'Cameras' },
  { key: 'party', label: 'Party & Audio' },
  { key: 'tools', label: 'Power Tools' },
  { key: 'camping', label: 'Camping' },
  { key: 'electronics', label: 'Electronics' },
];

export default function Explore() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const cacheKey = `explore:${category}:${query.trim()}:${sortBy}`;
  const cachedExplore = getCached(cacheKey);
  const [listings, setListings] = useState(cachedExplore || []);
  const [loading, setLoading] = useState(!cachedExplore);
  const [aiOpen, setAiOpen] = useState(false);

  const fetchListings = async (silent = false) => {
    if (!silent && !getCached(cacheKey)) setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '40', sort: sortBy });
      if (category) params.set('category', category);
      if (query.trim()) params.set('q', query.trim());
      const res = await api.get(`/listings?${params.toString()}`);
      const all = res.data?.data?.listings || [];
      const filtered = user?._id
        ? all.filter((item) => (item.owner?._id || item.owner) !== user._id)
        : all;
      setCached(cacheKey, filtered);
      setListings(filtered);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchListings(Boolean(getCached(cacheKey))), 150);
    return () => clearTimeout(t);
  }, [category, query, sortBy]);

  useLiveSync(() => fetchListings(true), {
    intervalMs: 15000,
    deps: [category, query, sortBy, user?._id],
  });

  return (
    <div className="flex flex-col gap-5 pb-6">
      <div>
        <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111311]">
          Explore Gear
        </h1>
        <p className="text-[13px] text-[#6B6E68]">
          Verified gear near you — check AI condition scores, chat, or hop on a video call.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center gap-2.5 rounded-full bg-white border border-[#111311]/10 px-4 py-2.5 shadow-sm">
          <Search size={17} className="text-[#6B6E68]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search JBL headphones, Sony camera, drill..."
            className="w-full bg-transparent text-[14px] text-[#111311] placeholder:text-[#6B6E68] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111311] px-4 py-2.5 text-[13px] font-bold text-white cursor-pointer shrink-0"
        >
          <Sparkles size={15} className="text-[#DBFA52]" />
          Ask Rentlo AI
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c.key || 'all'}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer ${
                category === c.key
                  ? 'bg-[#111311] text-white'
                  : 'bg-white text-[#111311] border border-[#111311]/8'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-full bg-white border border-[#111311]/10 px-3.5 py-1.5 text-[12px] font-semibold text-[#111311] focus:outline-none"
        >
          <option value="-createdAt">Newest first</option>
          <option value="pricePerDay">Cheapest first</option>
          <option value="-avgRating">Top rated</option>
        </select>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : listings.length === 0 ? (
        <div className="rounded-[24px] bg-white p-8 text-center text-[14px] text-[#6B6E68]">
          No items match your search. Try asking Rentlo AI or host the first item!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => (
            <div
              key={item._id}
              onClick={() => navigate(`/listings/${item._id}`)}
              className="rounded-[24px] bg-white border border-[#111311]/8 overflow-hidden shadow-card cursor-pointer transition-transform hover:-translate-y-0.5 flex flex-col"
            >
              <div className="relative h-44 bg-[#EAEBE2]">
                <img src={item.images?.[0]} alt={item.title} className="h-full w-full object-cover" />
                <span className="absolute top-3 left-3 rounded-full bg-[#111311]/85 backdrop-blur px-2.5 py-1 text-[10px] font-bold text-[#DBFA52]">
                  AI {item.aiConditionReport?.score || 95}%
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#6B6E68]">
                    <span className="flex items-center gap-1 truncate">
                      <MapPin size={11} /> {item.location?.address?.city || 'Nearby'}
                    </span>
                    <span className="flex items-center gap-0.5 font-bold text-[#111311]">
                      <Star size={11} className="fill-[#111311]" /> {item.avgRating || 5.0}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-[16px] font-bold text-[#111311] leading-snug">
                    {item.title}
                  </h3>
                  {item.useCases?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.useCases.slice(0, 3).map((uc) => (
                        <span
                          key={uc}
                          className="rounded-full bg-[#F4F4EE] px-2 py-0.5 text-[10px] font-semibold text-[#6B6E68]"
                        >
                          {uc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#111311]/6 flex items-center justify-between">
                  <div>
                    <span className="text-[18px] font-extrabold text-[#111311]">₹{item.pricePerDay}</span>
                    <span className="text-[11px] text-[#6B6E68]"> / day</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-3 py-1 text-[11px] font-bold text-[#111311]">
                    <ShieldCheck size={12} /> Inspect
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AskRentloAIModal isOpen={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X, Sparkles, ArrowRight, Loader2, MapPin, Users } from 'lucide-react';
import api from '../../lib/api';

export default function AskRentloAIModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('I am hosting a party this weekend, suggest items I need to rent');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAsk = async (e) => {
    e?.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/ai/suggest', { prompt });
      setResult(res.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach Rentlo AI right now.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center bg-[#111311]/55 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-[#F4F4EE] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl border border-[#111311]/10 max-h-[88dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111311] border border-[#111311]/10 cursor-pointer"
          >
            <X size={16} />
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3 py-1 text-[12px] font-bold text-white">
            <Sparkles size={12} className="text-[#DBFA52]" />
            Gemini Rentlo AI
          </span>
          <div className="w-9" />
        </div>

        <h2 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-[#111311]">
          Tell us what you&apos;re planning
        </h2>
        <p className="text-[12px] text-[#6B6E68] mt-1">
          Ask for party gear, gaming setups, shoots, or trips—Rentlo AI matches real listings &amp; active owners.
        </p>

        <form onSubmit={handleAsk} className="mt-4">
          <div className="rounded-[20px] border-2 border-[#111311] bg-white p-3.5">
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. I want to host a house party for 20 friends..."
              className="w-full resize-none bg-transparent text-[14px] font-medium text-[#111311] placeholder:text-[#6B6E68] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-3 w-full flex items-center justify-between rounded-full bg-[#DBFA52] px-5 py-3 text-[14px] font-bold text-[#111311] shadow-sm hover:brightness-95 cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Asking Gemini AI...' : 'Get AI Suggestions'}</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111311] text-white">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
            </span>
          </button>
        </form>

        {error && (
          <div className="mt-3 rounded-[14px] bg-red-50 border border-red-200 p-3 text-[12px] text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-5 flex flex-col gap-3">
            <div className="rounded-[18px] bg-[#111311] p-4 text-white text-[13px] leading-relaxed">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#DBFA52] mb-1">
                <Sparkles size={12} /> AI Recommendation
              </div>
              {result.reply}
            </div>

            {result.matchedListings?.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="text-[12px] font-bold text-[#111311]">
                  Real items hosted &amp; rented by neighbors:
                </div>
                {result.matchedListings.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/listings/${item._id}`);
                    }}
                    className="w-full text-left rounded-[18px] bg-white border border-[#111311]/8 p-3 flex items-center justify-between gap-3 hover:bg-[#EAEBE2] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.images?.[0]}
                        alt={item.title}
                        className="h-12 w-12 rounded-[12px] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#111311] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#6B6E68] flex items-center gap-2 truncate">
                          <span className="inline-flex items-center gap-0.5">
                            <Users size={10} /> Host: {item.owner?.name || 'Owner'}
                          </span>
                          <span>·</span>
                          <span>{item.rentedCount || 0}x rented</span>
                        </div>
                        <div className="text-[11px] text-[#6B6E68] flex items-center gap-1 truncate">
                          <MapPin size={10} /> {item.location?.address?.city || 'Nearby'} · ₹{item.pricePerDay}/day
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={15} className="text-[#111311] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

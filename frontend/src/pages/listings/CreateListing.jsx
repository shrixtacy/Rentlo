import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Plus,
  X,
  RotateCcw,
} from 'lucide-react';
import api from '../../lib/api';
import LocationPicker from '../../components/map/LocationPicker';

const DRAFT_KEY = 'rentlo_host_item_draft';

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const CATEGORIES = [
  { key: 'headphones', label: 'Headphones & Audio', emoji: '🎧' },
  { key: 'cameras', label: 'Cameras & Drones', emoji: '📷' },
  { key: 'party', label: 'Party & Events', emoji: '🎉' },
  { key: 'tools', label: 'Power Tools', emoji: '🔧' },
  { key: 'camping', label: 'Camping & Outdoor', emoji: '⛺' },
  { key: 'electronics', label: 'Electronics', emoji: '💻' },
  { key: 'bikes', label: 'Bikes & Mobility', emoji: '🚲' },
  { key: 'sports', label: 'Sports Gear', emoji: '⚽' },
];

const USE_CASES_BY_CATEGORY = {
  headphones: ['Gaming', 'Listening Music', 'Podcasting', 'Studio Editing', 'Travel', 'Online Meetings'],
  cameras: ['Wedding Shoot', 'YouTube & Vlogging', 'Product Photography', 'Short Film', 'Travel'],
  party: ['House Party', 'Karaoke Night', 'Birthday Event', 'DJ Set', 'Movie Night'],
  tools: ['Home DIY', 'Furniture Assembly', 'Wall Mounting', 'Woodworking', 'Car Care'],
  camping: ['Weekend Trek', 'Family Camping', 'Beach Trip', 'Stargazing'],
  electronics: ['Gaming', 'Work & Coding', 'Presentations', 'Movie Night'],
  bikes: ['City Commute', 'Weekend Trail', 'Fitness'],
  sports: ['Weekend Match', 'Training', 'Tournament'],
};

export default function CreateListing() {
  const navigate = useNavigate();
  const initial = loadDraft();
  const [step, setStep] = useState(initial.step || 1);

  // Step 1
  const [category, setCategory] = useState(initial.category || 'headphones');

  // Step 2: Details & Use Cases
  const [title, setTitle] = useState(initial.title || '');
  const [brand, setBrand] = useState(initial.brand || '');
  const [modelName, setModelName] = useState(initial.modelName || '');
  const [about, setAbout] = useState(initial.about || '');
  const [description, setDescription] = useState(initial.description || '');
  const [techPointInput, setTechPointInput] = useState('');
  const [technicalPoints, setTechnicalPoints] = useState(initial.technicalPoints || []);
  const [useCases, setUseCases] = useState(initial.useCases || []);

  // Step 3: Condition
  const [conditionStatus, setConditionStatus] = useState(initial.conditionStatus || 'Good');
  const [conditionNotes, setConditionNotes] = useState(initial.conditionNotes || '');
  const [damageNotes, setDamageNotes] = useState(initial.damageNotes || '');

  // Step 4: Photo + Gemini AI Check
  const [photoPreview, setPhotoPreview] = useState(initial.photoPreview || '');
  const [aiChecking, setAiChecking] = useState(false);
  const [aiReport, setAiReport] = useState(initial.aiReport || null);

  // Step 5: Pricing & Location
  const [pricingModel, setPricingModel] = useState(initial.pricingModel || 'day'); // 'day' | 'month'
  const [pricePerDay, setPricePerDay] = useState(initial.pricePerDay || '500');
  const [pricePerMonth, setPricePerMonth] = useState(initial.pricePerMonth || '9000');
  const [maxHostDays, setMaxHostDays] = useState(initial.maxHostDays || '30');
  const [securityDeposit, setSecurityDeposit] = useState(initial.securityDeposit || '2000');
  const [city, setCity] = useState(initial.city || 'Bengaluru');
  const [fullAddress, setFullAddress] = useState(initial.fullAddress || 'Indiranagar, 12th Main');
  const [coords, setCoords] = useState(initial.coords || [77.6412, 12.9718]); // [lng, lat]
  const [submitting, setSubmitting] = useState(false);
  const [hasDraft, setHasDraft] = useState(() => Boolean(localStorage.getItem(DRAFT_KEY)));

  const persistDraft = useCallback(() => {
    const payload = {
      step,
      category,
      title,
      brand,
      modelName,
      about,
      description,
      technicalPoints,
      useCases,
      conditionStatus,
      conditionNotes,
      damageNotes,
      photoPreview: photoPreview && photoPreview.length < 1_500_000 ? photoPreview : '',
      aiReport,
      pricingModel,
      pricePerDay,
      pricePerMonth,
      maxHostDays,
      securityDeposit,
      city,
      fullAddress,
      coords,
      updatedAt: Date.now(),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      setHasDraft(true);
    } catch {
      // Retry without photoPreview if localStorage quota is tight
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...payload, photoPreview: '' }));
        setHasDraft(true);
      } catch {
        // Ignore storage errors in private mode
      }
    }
  }, [
    step, category, title, brand, modelName, about, description, technicalPoints,
    useCases, conditionStatus, conditionNotes, damageNotes, photoPreview, aiReport,
    pricingModel, pricePerDay, pricePerMonth, maxHostDays, securityDeposit, city,
    fullAddress, coords,
  ]);

  useEffect(() => {
    persistDraft();
  }, [persistDraft]);

  useEffect(() => {
    const flush = () => persistDraft();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [persistDraft]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    setStep(1);
    setCategory('headphones');
    setTitle('');
    setBrand('');
    setModelName('');
    setAbout('');
    setDescription('');
    setTechnicalPoints([]);
    setUseCases([]);
    setConditionStatus('Good');
    setConditionNotes('');
    setDamageNotes('');
    setPhotoPreview('');
    setAiReport(null);
    setPricingModel('day');
    setPricePerDay('500');
    setPricePerMonth('9000');
    setMaxHostDays('30');
    setSecurityDeposit('2000');
    toast.success('Draft cleared');
  };

  const toggleUseCase = (uc) => {
    setUseCases((prev) => (prev.includes(uc) ? prev.filter((x) => x !== uc) : [...prev, uc]));
  };

  const addTechPoint = () => {
    if (!techPointInput.trim()) return;
    setTechnicalPoints((prev) => [...prev, techPointInput.trim()]);
    setTechPointInput('');
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        setPhotoPreview(compressed);
        setAiReport(null);
      };
      img.onerror = () => {
        setPhotoPreview(reader.result);
        setAiReport(null);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRunAICheck = async () => {
    setAiChecking(true);
    try {
      const res = await api.post('/ai/check-condition', {
        imageBase64: photoPreview.startsWith('data:') ? photoPreview : undefined,
        imageUrl: !photoPreview.startsWith('data:') ? photoPreview : undefined,
        title,
        description: `${description} ${about}`,
        conditionNotes: `${conditionStatus} ${conditionNotes} ${damageNotes}`,
        role: 'owner',
      });
      const report = res.data?.data?.report;
      setAiReport(report);
      if (report?.mismatchDetected) {
        toast.error('Gemini AI spotted a mismatch between your description and condition/photo!');
      } else {
        toast.success('Gemini AI verified your item photo & description!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI check failed');
    } finally {
      setAiChecking(false);
    }
  };

  const applyAIRecommendations = () => {
    if (!aiReport?.recommendedPoints?.length) return;
    const merged = Array.from(new Set([...technicalPoints, ...aiReport.recommendedPoints]));
    setTechnicalPoints(merged);
    if (aiReport.mismatchDetected) {
      setDescription((prev) => `${prev}\n\nVerified Condition Notes: ${aiReport.recommendedPoints.join(' • ')}`);
    }
    toast.success('AI recommended points added to your listing!');
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.longitude, pos.coords.latitude]);
        toast.success('GPS coordinates captured!');
      },
      () => toast.error('Could not access GPS location')
    );
  };

  const handlePublish = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error('Please fill product name and description');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/listings', {
        title: title.trim(),
        brand: brand.trim(),
        modelName: modelName.trim(),
        about: about.trim(),
        description: description.trim(),
        technicalPoints,
        useCases,
        category,
        conditionStatus,
        conditionNotes,
        damageNotes,
        aiConditionReport: aiReport || {
          score: 94,
          verdict: 'GOOD',
          summary: 'Owner verified condition.',
          recommendedPoints: technicalPoints,
        },
        pricingModel,
        pricePerDay:
          pricingModel === 'day'
            ? Number(pricePerDay)
            : Math.max(1, Math.round(Number(pricePerMonth) / 30)),
        pricePerMonth:
          pricingModel === 'month' ? Number(pricePerMonth) : Number(pricePerDay) * 22,
        maxHostDays: Number(maxHostDays) || 30,
        isPublished: false,
        securityDeposit: Number(securityDeposit),
        images: [
          photoPreview ||
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        ],
        location: {
          type: 'Point',
          coordinates: coords,
          address: { city, full: fullAddress },
        },
      });
      localStorage.removeItem(DRAFT_KEY);
      toast.success('Item published to Rentlo!');
      navigate(`/listings/${res.data?.data?.listing?._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to publish listing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="rounded-[28px] bg-white border border-[#111311]/8 p-5 sm:p-7 shadow-card">
        {/* Step Progress */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3 py-1 text-[11px] font-bold text-[#DBFA52]">
              Step {step} of 5
            </span>
            {hasDraft && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EAEBE2] px-2.5 py-1 text-[10px] font-bold text-[#111311]">
                Draft saved
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasDraft && (
              <button
                type="button"
                onClick={clearDraft}
                title="Discard saved draft"
                className="inline-flex items-center gap-1 rounded-full border border-[#111311]/15 px-2.5 py-1 text-[10px] font-bold text-[#6B6E68] hover:text-[#111311] cursor-pointer"
              >
                <RotateCcw size={11} /> Clear
              </button>
            )}
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  className={`h-2 w-6 sm:w-7 rounded-full transition-colors ${
                    s <= step ? 'bg-[#111311]' : 'bg-[#EAEBE2]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* STEP 1: Category */}
        {step === 1 && (
          <div>
            <h1 className="text-[24px] font-extrabold text-[#111311]">Select item category</h1>
            <p className="text-[13px] text-[#6B6E68] mt-1">
              Choose the category that best fits what you are hosting for rent.
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`rounded-[20px] p-3.5 text-left border transition-all cursor-pointer ${
                    category === c.key
                      ? 'bg-[#111311] text-white border-[#111311]'
                      : 'bg-[#F4F4EE] text-[#111311] border-transparent hover:border-[#111311]/20'
                  }`}
                >
                  <div className="text-[22px]">{c.emoji}</div>
                  <div className="mt-2 text-[12px] font-bold leading-snug">{c.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Details, Technical Points & Use Cases */}
        {step === 2 && (
          <div className="flex flex-col gap-3.5">
            <div>
              <h1 className="text-[24px] font-extrabold text-[#111311]">Product details &amp; use cases</h1>
              <p className="text-[13px] text-[#6B6E68]">
                Tell renters what it is, key specs, and where it can be used.
              </p>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Product Name (e.g. JBL Tour One M2 Headphones)"
              className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] font-medium focus:outline-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Company / Brand (e.g. JBL, Sony)"
                className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
              />
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="Model (e.g. Tour One M2)"
                className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Short About summary (1 line)"
              className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
            />

            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description & how it works..."
              className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
            />

            {/* Technical Points */}
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#6B6E68] mb-1.5">
                Technical Points
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={techPointInput}
                  onChange={(e) => setTechPointInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTechPoint())}
                  placeholder="e.g. 50h battery, USB-C fast charge"
                  className="flex-1 rounded-full bg-[#F4F4EE] px-4 py-2 text-[13px] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTechPoint}
                  className="rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {technicalPoints.map((pt, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full bg-[#E9F8B0] px-3 py-1 text-[11px] font-bold text-[#111311]"
                  >
                    {pt}
                    <X
                      size={12}
                      className="cursor-pointer"
                      onClick={() => setTechnicalPoints((prev) => prev.filter((_, i) => i !== idx))}
                    />
                  </span>
                ))}
              </div>
            </div>

            {/* Where will it be used? */}
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#6B6E68] mb-1.5">
                Where will this item be used?
              </label>
              <div className="flex flex-wrap gap-2">
                {(USE_CASES_BY_CATEGORY[category] || ['General Use']).map((uc) => {
                  const active = useCases.includes(uc);
                  return (
                    <button
                      key={uc}
                      type="button"
                      onClick={() => toggleUseCase(uc)}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-[#111311] text-[#DBFA52]'
                          : 'bg-[#F4F4EE] text-[#111311]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {uc}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Condition & Damage */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-[24px] font-extrabold text-[#111311]">Condition &amp; working check</h1>
              <p className="text-[13px] text-[#6B6E68]">
                Be honest about condition—Gemini AI will cross-check your photo in the next step.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {['Mint', 'Good', 'Fair', 'Worn'].map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setConditionStatus(cond)}
                  className={`rounded-[16px] py-3 text-[13px] font-bold cursor-pointer ${
                    conditionStatus === cond
                      ? 'bg-[#111311] text-[#DBFA52]'
                      : 'bg-[#F4F4EE] text-[#111311]'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="How is it working? (e.g. Left & right drivers balanced, ANC works perfectly)"
              className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
            />
            <textarea
              rows={2}
              value={damageNotes}
              onChange={(e) => setDamageNotes(e.target.value)}
              placeholder="Any scratches, tears, or wear? (Leave blank if none)"
              className="w-full rounded-[16px] bg-[#F4F4EE] px-4 py-3 text-[14px] focus:outline-none"
            />
          </div>
        )}

        {/* STEP 4: Upload Photo & Gemini AI Verification */}
        {step === 4 && (
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-[24px] font-extrabold text-[#111311]">
                Upload photo &amp; Gemini AI check
              </h1>
              <p className="text-[13px] text-[#6B6E68]">
                Gemini AI inspects your photo against your description and recommends honest points.
              </p>
            </div>

            <label className="rounded-[22px] border-2 border-dashed border-[#111311]/20 bg-[#F4F4EE] p-6 text-center cursor-pointer hover:border-[#111311]">
              <input type="file" accept="image/*" onChange={handlePhotoFile} className="hidden" />
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="mx-auto max-h-56 rounded-[16px] object-cover"
                />
              ) : (
                <div className="flex flex-col items-center">
                  <Upload size={26} className="text-[#111311]" />
                  <span className="mt-2 text-[13px] font-bold text-[#111311]">
                    Tap to upload item photo
                  </span>
                  <span className="text-[11px] text-[#6B6E68]">JPG, PNG supported</span>
                </div>
              )}
            </label>

            <button
              type="button"
              onClick={handleRunAICheck}
              disabled={aiChecking}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111311] py-3 text-[13px] font-bold text-[#DBFA52] cursor-pointer disabled:opacity-60"
            >
              <Sparkles size={15} />
              {aiChecking ? 'Gemini AI is inspecting photo...' : 'Verify Photo & Description with Gemini AI'}
            </button>

            {aiReport && (
              <div
                className={`rounded-[20px] p-4 border ${
                  aiReport.mismatchDetected
                    ? 'bg-[#FEF3C7] border-[#F59E0B]'
                    : 'bg-[#E9F8B0] border-[#16A34A]/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#111311]">
                    {aiReport.mismatchDetected ? (
                      <AlertTriangle size={16} className="text-[#D97706]" />
                    ) : (
                      <CheckCircle2 size={16} className="text-[#16A34A]" />
                    )}
                    AI Score: {aiReport.score}% ({aiReport.verdict})
                  </span>
                  <span className="text-[10px] font-mono uppercase text-[#6B6E68]">
                    {aiReport.aiProvider}
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#111311]">{aiReport.summary}</p>
                {aiReport.recommendedPoints?.length > 0 && (
                  <div className="mt-3">
                    <div className="text-[11px] font-bold uppercase text-[#111311]">
                      Recommended points for your description:
                    </div>
                    <ul className="mt-1 text-[12px] text-[#111311] list-disc pl-4">
                      {aiReport.recommendedPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={applyAIRecommendations}
                      className="mt-3 rounded-full bg-[#111311] px-4 py-1.5 text-[11px] font-bold text-[#DBFA52] cursor-pointer"
                    >
                      Apply AI Points to Listing
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Pricing Model (Per Day / Per Month), Hosting Duration & Location */}
        {step === 5 && (
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-[24px] font-extrabold text-[#111311]">Hosting model &amp; duration</h1>
              <p className="text-[13px] text-[#6B6E68]">
                Choose Per Day (2% fee) or Per Month (20% fee) and how many days to host.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { key: 'day', title: 'Per Day', sub: '2% platform fee' },
                { key: 'month', title: 'Per Month', sub: '20% platform fee' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setPricingModel(m.key)}
                  className={`rounded-[18px] p-3.5 text-left border cursor-pointer ${
                    pricingModel === m.key
                      ? 'bg-[#111311] text-white border-[#111311]'
                      : 'bg-[#F4F4EE] text-[#111311] border-transparent'
                  }`}
                >
                  <div className="text-[14px] font-extrabold">{m.title}</div>
                  <div
                    className={`text-[11px] font-semibold ${
                      pricingModel === m.key ? 'text-[#DBFA52]' : 'text-[#6B6E68]'
                    }`}
                  >
                    {m.sub}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {pricingModel === 'day' ? (
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                    Price Per Day (₹)
                  </label>
                  <input
                    type="number"
                    value={pricePerDay}
                    onChange={(e) => setPricePerDay(e.target.value)}
                    className="w-full rounded-[14px] bg-[#F4F4EE] px-3 py-2.5 text-[14px] font-bold focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                    Price Per Month (₹)
                  </label>
                  <input
                    type="number"
                    value={pricePerMonth}
                    onChange={(e) => setPricePerMonth(e.target.value)}
                    className="w-full rounded-[14px] bg-[#F4F4EE] px-3 py-2.5 text-[14px] font-bold focus:outline-none"
                  />
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                  Host For (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxHostDays}
                  onChange={(e) => setMaxHostDays(e.target.value)}
                  className="w-full rounded-[14px] bg-[#F4F4EE] px-3 py-2.5 text-[14px] font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                  Deposit (₹)
                </label>
                <input
                  type="number"
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(e.target.value)}
                  className="w-full rounded-[14px] bg-[#F4F4EE] px-3 py-2.5 text-[14px] font-bold focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-[14px] bg-[#E9F8B0] px-3.5 py-2.5 text-[12px] font-semibold text-[#111311]">
              Note: Newly hosted items start as <strong>Off-Rent</strong> by default. You can turn them Live on the <strong>Rentals</strong> page anytime.
            </div>

            <LocationPicker
              coordinates={coords}
              city={city}
              state=""
              pincode=""
              fullAddress={fullAddress}
              height="190px"
              onChange={(loc) => {
                setCoords(loc.coordinates);
                setCity(loc.city);
                setFullAddress(loc.fullAddress);
              }}
            />
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-6 pt-4 border-t border-[#111311]/8 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111311]/15 px-4 py-2.5 text-[13px] font-bold text-[#111311] cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#DBFA52] px-5 py-2.5 text-[13px] font-extrabold text-[#111311] cursor-pointer"
            >
              Next <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 rounded-full bg-[#DBFA52] px-6 py-3 text-[14px] font-extrabold text-[#111311] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish Item'} <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

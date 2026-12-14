import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  LogOut,
  Trophy,
  Package,
  Star,
  Save,
  Wallet,
  CreditCard,
  Settings,
  Pencil,
  MapPin,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../lib/api';
import LocationPicker from '../components/map/LocationPicker';
import AdmitOneTicket from '../components/ui/admit-one-ticket';

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [editMode, setEditMode] = useState(false);
  const [payoutModal, setPayoutModal] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [stateName, setStateName] = useState(user?.address?.state || '');
  const [pincode, setPincode] = useState(user?.address?.pincode || '');
  const [fullAddress, setFullAddress] = useState(user?.address?.full || '');
  const [coords, setCoords] = useState(user?.location?.coordinates || [77.6412, 12.9718]);

  const [upiId, setUpiId] = useState(user?.payoutMethods?.upiId || '');
  const [bankName, setBankName] = useState(user?.payoutMethods?.bankAccount?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(
    user?.payoutMethods?.bankAccount?.accountNumber || ''
  );
  const [ifsc, setIfsc] = useState(user?.payoutMethods?.bankAccount?.ifsc || '');

  const [myListings, setMyListings] = useState([]);
  const [saving, setSaving] = useState(false);

  const isImageAvatar =
    typeof user?.avatar === 'string' &&
    (user.avatar.startsWith('http') || user.avatar.startsWith('data:'));

  useEffect(() => {
    api
      .get('/auth/me')
      .then((res) => {
        const u = res.data?.data?.user;
        if (u) {
          updateUser(u);
          setName(u.name || '');
          setBio(u.bio || '');
          setCity(u.address?.city || '');
          setStateName(u.address?.state || '');
          setPincode(u.address?.pincode || '');
          setFullAddress(u.address?.full || '');
          if (u.location?.coordinates?.length === 2) setCoords(u.location.coordinates);
          setUpiId(u.payoutMethods?.upiId || '');
          setBankName(u.payoutMethods?.bankAccount?.bankName || '');
          setAccountNumber(u.payoutMethods?.bankAccount?.accountNumber || '');
          setIfsc(u.payoutMethods?.bankAccount?.ifsc || '');
        }
      })
      .catch(() => {});

    api
      .get('/users/listings')
      .then((res) => setMyListings(res.data?.data?.listings || []))
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/users/profile', {
        name,
        bio,
        address: { city, state: stateName, pincode, full: fullAddress },
        location: { type: 'Point', coordinates: coords },
      });
      if (res.data?.data?.user) updateUser(res.data.data.user);
      setEditMode(false);
      toast.success('Profile & location saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePayoutMethods = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/wallet/payout-methods', {
        upiId: upiId.trim(),
        bankAccount: {
          accountHolder: name,
          bankName: bankName.trim(),
          accountNumber: accountNumber.trim(),
          ifsc: ifsc.trim().toUpperCase(),
        },
      });
      updateUser({ payoutMethods: res.data?.data?.payoutMethods });
      setPayoutModal(false);
      toast.success('Payout methods saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save payout methods');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5 pb-10">
      {/* Unified Interactive Rentlo Member Pass Ticket */}
      <div className="flex flex-col items-center justify-center pt-1">
        <AdmitOneTicket
          name={user?.name || 'Rentlo Member'}
          avatar={user?.avatar}
          email={user?.email}
          userCode={user?.userCode}
          verified
          points={user?.rentalPoints || 0}
          rating={user?.avgRating || 5.0}
          address={[fullAddress, city, stateName, pincode].filter(Boolean).join(', ') || 'Set your address in Settings'}
          stubText="RENTLO."
          watermark="2026"
        />
      </div>

      {/* Appearance / Dark Mode Toggle (Profile Only) */}
      <div className="rounded-[24px] bg-white border border-[#111311]/8 p-4 shadow-card flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111311] text-[#DBFA52]">
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </span>
          <div>
            <p className="text-[14px] font-extrabold text-[#111311]">Appearance</p>
            <p className="text-[11px] text-[#6B6E68]">
              {theme === 'dark'
                ? 'Dark Mode active (Lemon Green & Pitch Black)'
                : 'Light Mode active (Cream & Charcoal)'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="inline-flex items-center gap-2 rounded-full bg-[#111311] px-4 py-2 text-[12px] font-extrabold text-[#DBFA52] cursor-pointer active:scale-95 transition-transform"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={14} /> Light
            </>
          ) : (
            <>
              <Moon size={14} /> Dark
            </>
          )}
        </button>
      </div>

      {/* 3 Quick Action Buttons: Rentlo Vault (Wallet), Payment Method, Settings */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/wallet')}
          className="rounded-[20px] bg-[#111311] text-white p-3.5 shadow-card flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DBFA52] text-[#111311]">
            <Wallet size={18} />
          </span>
          <span className="mt-2 text-[12px] font-extrabold">Rentlo Vault</span>
          <span className="text-[11px] text-[#DBFA52] font-bold">
            ₹{Number(user?.walletBalance || 0).toLocaleString('en-IN')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setPayoutModal(true)}
          className="rounded-[20px] bg-white border border-[#111311]/8 p-3.5 shadow-card flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F4EE] text-[#111311]">
            <CreditCard size={18} />
          </span>
          <span className="mt-2 text-[12px] font-extrabold text-[#111311]">Payment Method</span>
          <span className="text-[10px] text-[#6B6E68] truncate w-full">
            {upiId || (accountNumber ? 'Bank Linked' : 'Add UPI / Bank')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setEditMode((v) => !v)}
          className="rounded-[20px] bg-white border border-[#111311]/8 p-3.5 shadow-card flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F4EE] text-[#111311]">
            <Settings size={18} />
          </span>
          <span className="mt-2 text-[12px] font-extrabold text-[#111311]">Settings</span>
          <span className="text-[10px] text-[#6B6E68]">
            {editMode ? 'Close edit' : 'Edit profile'}
          </span>
        </button>
      </div>

      {/* Profile Display View vs Edit Form */}
      {!editMode ? (
        <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-extrabold text-[#111311]">Profile Details</h2>
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F4F4EE] px-3 py-1.5 text-[11px] font-bold text-[#111311] cursor-pointer"
            >
              <Pencil size={12} /> Edit
            </button>
          </div>
          <div className="rounded-[16px] bg-[#F4F4EE] p-3.5 text-[13px] flex flex-col gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#6B6E68] block">Bio</span>
              <span className="font-medium text-[#111311]">
                {bio || 'No bio added yet. Tap Edit to introduce yourself.'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-[#6B6E68] block">Location</span>
              <span className="font-semibold text-[#111311] inline-flex items-center gap-1">
                <MapPin size={12} />
                {[fullAddress, city, stateName, pincode].filter(Boolean).join(', ') || 'Location not set yet'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-extrabold text-[#111311]">Edit Profile &amp; Location</h2>
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="text-[12px] font-bold text-[#6B6E68] cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#6B6E68] mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-[14px] bg-[#F4F4EE] px-4 py-2.5 text-[14px] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#6B6E68] mb-1">Bio / Description</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell renters about your gear care and pickup timings..."
              className="w-full rounded-[14px] bg-[#F4F4EE] px-4 py-2.5 text-[14px] focus:outline-none"
            />
          </div>

          <LocationPicker
            coordinates={coords}
            city={city}
            state={stateName}
            pincode={pincode}
            fullAddress={fullAddress}
            height="210px"
            onChange={(loc) => {
              setCoords(loc.coordinates);
              setCity(loc.city);
              setStateName(loc.state);
              setPincode(loc.pincode);
              setFullAddress(loc.fullAddress);
            }}
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#DBFA52] py-3 text-[13px] font-extrabold text-[#111311] cursor-pointer"
          >
            <Save size={15} /> {saving ? 'Saving...' : 'Save Profile & Location'}
          </button>
        </form>
      )}

      {/* Hosted Listings */}
      <div className="rounded-[26px] bg-white border border-[#111311]/8 p-5 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[17px] font-extrabold text-[#111311] flex items-center gap-2">
            <Package size={16} /> My Hosted Items ({myListings.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('/listings/create')}
            className="rounded-full bg-[#111311] px-3.5 py-1.5 text-[11px] font-bold text-[#DBFA52] cursor-pointer"
          >
            + Host Item
          </button>
        </div>
        {myListings.length === 0 ? (
          <p className="text-[13px] text-[#6B6E68]">You haven&apos;t hosted any items yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {myListings.map((l) => (
              <div
                key={l._id}
                onClick={() => navigate(`/listings/${l._id}`)}
                className="rounded-[16px] bg-[#F4F4EE] p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-bold truncate">{l.title}</span>
                <span className="text-[12px] font-extrabold">₹{l.pricePerDay}/d</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#111311]/12 py-3 text-[13px] font-bold text-[#DC2626] cursor-pointer"
      >
        <LogOut size={15} /> Sign out
      </button>

      {/* Payment Method (UPI & Bank) Modal */}
      {payoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111311]/55 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSavePayoutMethods}
            className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl flex flex-col gap-3.5"
          >
            <h3 className="text-[20px] font-extrabold text-[#111311]">Payout &amp; Payment Methods</h3>
            <p className="text-[12px] text-[#6B6E68]">
              Save your UPI ID and Bank Account for instant withdrawals from Rentlo Vault.
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okicici"
                className="w-full rounded-[14px] bg-[#F4F4EE] px-4 py-2.5 text-[13px] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#6B6E68] mb-1">
                Bank Name
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="HDFC / SBI / ICICI"
                className="w-full rounded-[14px] bg-[#F4F4EE] px-4 py-2.5 text-[13px] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Account Number"
                className="rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] focus:outline-none"
              />
              <input
                type="text"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                placeholder="IFSC Code"
                className="rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] uppercase focus:outline-none"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setPayoutModal(false)}
                className="flex-1 rounded-full border border-[#111311]/15 py-2.5 text-[13px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-full bg-[#DBFA52] py-2.5 text-[13px] font-extrabold text-[#111311] cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Methods'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

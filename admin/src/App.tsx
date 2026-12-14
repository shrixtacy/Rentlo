import { useCallback, useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { Lock, ShieldCheck } from "lucide-react";
import RentloAdminDashboard, { type AdminOverviewData } from "@/components/ui/fernly-project-dashboard";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://rentlo-backend-omega.vercel.app/api"
    : "http://localhost:5000/api");

export default function App() {
  const [adminKey, setAdminKey] = useState<string>(
    () => sessionStorage.getItem("rentlo_admin_key") || ""
  );
  const [passInput, setPassInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const fetchOverview = useCallback(
    async (keyToUse?: string) => {
      const key = keyToUse ?? adminKey;
      if (!key) return;
      setLoading(true);
      setAuthError("");
      try {
        const res = await axios.get(`${API_URL}/admin/overview`, {
          headers: { "x-admin-key": key },
        });
        setData(res.data?.data || null);
        setLastSyncedAt(new Date());
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          sessionStorage.removeItem("rentlo_admin_key");
          setAdminKey("");
          setAuthError("Invalid Admin Passkey.");
        } else {
          setAuthError(err?.response?.data?.message || "Could not reach Rentlo backend.");
        }
      } finally {
        setLoading(false);
      }
    },
    [adminKey]
  );

  useEffect(() => {
    if (!adminKey) return;
    fetchOverview(adminKey);
    const id = setInterval(() => {
      if (document.visibilityState === "visible") fetchOverview(adminKey);
    }, 15000);
    return () => clearInterval(id);
  }, [adminKey, fetchOverview]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = passInput.trim();
    if (!trimmed) return;
    sessionStorage.setItem("rentlo_admin_key", trimmed);
    setAdminKey(trimmed);
    await fetchOverview(trimmed);
  };

  const handleToggleListing = async (listingId: string) => {
    if (!adminKey) return;
    await axios.patch(
      `${API_URL}/admin/listings/${listingId}/toggle`,
      {},
      { headers: { "x-admin-key": adminKey } }
    );
    fetchOverview(adminKey);
  };

  const handleLock = () => {
    sessionStorage.removeItem("rentlo_admin_key");
    setAdminKey("");
    setData(null);
    setPassInput("");
  };

  if (!adminKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111311] p-4 text-white">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#181b18] p-7 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[20px] font-extrabold tracking-tight">
              Rentlo <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#DBFA52]" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-3 py-1 font-mono text-[10px] font-bold text-[#111311]">
              <ShieldCheck size={12} /> ADMIN PORTAL
            </span>
          </div>

          <h1 className="mt-5 text-[26px] font-extrabold tracking-tight">
            Unlock Command Center
          </h1>
          <p className="mt-1.5 text-[13px] text-white/70">
            Standalone Rentlo operations portal. Enter your admin passkey to inspect live revenue, bookings, Vault payouts &amp; inventory.
          </p>

          <label className="mt-5 block">
            <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
              Admin Passkey
            </span>
            <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-white/15 bg-black/40 px-4 py-3">
              <Lock size={16} className="text-[#DBFA52]" />
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter admin passkey..."
                className="w-full bg-transparent text-[14px] text-white placeholder:text-white/40 focus:outline-none"
                autoFocus
              />
            </div>
          </label>

          {authError && (
            <div className="mt-3 rounded-xl bg-rose-500/15 px-3 py-2 text-[12px] text-rose-300">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-[#DBFA52] py-3 text-[14px] font-extrabold text-[#111311] cursor-pointer hover:brightness-95 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Enter Admin Portal"}
          </button>

          <p className="mt-4 text-center font-mono text-[11px] text-white/40">
            Default local key: rentlo-admin-2026 (override via ADMIN_KEY env)
          </p>
        </form>
      </div>
    );
  }

  return (
    <RentloAdminDashboard
      data={data}
      loading={loading}
      lastSyncedAt={lastSyncedAt}
      onRefresh={() => fetchOverview(adminKey)}
      onToggleListing={handleToggleListing}
      onLock={handleLock}
      apiUrl={API_URL}
      accent="#1d7347"
      theme="light"
    />
  );
}

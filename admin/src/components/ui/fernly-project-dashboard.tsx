import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Box,
  Check,
  ChevronUp,
  Eye,
  EyeOff,
  IndianRupee,
  LayoutDashboard,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ types */

export type AdminView = "dashboard" | "products" | "activity" | "users" | "settings";
export type Theme = "light" | "dark";

export interface AdminOverviewData {
  summary: {
    totalUsers: number;
    totalListings: number;
    liveListings: number;
    rentedListings: number;
    totalBookings: number;
    confirmedRentals: number;
    activeRentals: number;
    completedRentals: number;
    grossRevenue: number;
    platformCommission: number;
    depositsHeld: number;
    vaultLiability: number;
    withdrawnAmount: number;
    couponsRedeemed: number;
    openDisputes: number;
  };
  categoryBreakdown: { category: string; count: number; rented: number; live: number }[];
  dailyActivity: { d: string; full: string; count: number; v: number }[];
  users: any[];
  listings: any[];
  bookings: any[];
  transactions: any[];
  notifications: any[];
  disputes: any[];
}

export interface RentloAdminDashboardProps {
  data: AdminOverviewData | null;
  loading?: boolean;
  lastSyncedAt?: Date | null;
  onRefresh: () => void;
  onToggleListing: (listingId: string) => void;
  onLock: () => void;
  apiUrl: string;
  accent?: string;
  theme?: Theme;
  className?: string;
}

/* ----------------------------------------------------------------- helpers */

const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const fmtINR = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const initials = (name: string) =>
  (name || "R")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

interface NavItem {
  id: AdminView;
  label: string;
  icon: LucideIcon;
}

const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: "menu",
    label: "Telemetry",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard },
      { id: "products", label: "Products", icon: Box },
      { id: "activity", label: "Activity", icon: Activity },
      { id: "users", label: "Users & Vault", icon: Users },
    ],
  },
  {
    id: "general",
    label: "System",
    items: [{ id: "settings", label: "Settings", icon: Settings }],
  },
];
const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

const ACCENTS = [
  { id: "#1d7347", label: "Rentlo Forest", hex: "#1d7347" },
  { id: "#4d7c0f", label: "Rentlo Lime", hex: "#4d7c0f" },
  { id: "#1f4fa8", label: "Ocean", hex: "#1f4fa8" },
  { id: "#b1491d", label: "Ember", hex: "#b1491d" },
];

/* ------------------------------------------------------------------ styles */

const STYLE = `
.fy-root{
  --fy-950:color-mix(in srgb,var(--fy-a) 46%,#000);--fy-800:color-mix(in srgb,var(--fy-a) 76%,#000);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 86%,#fff);
  --fy-400:#DBFA52;--fy-100:color-mix(in oklab,var(--fy-a) 13%,#fff);
  --background:#e9ebe9;--muted:#f4f4ee;--card:#fdfdfc;--card-foreground:#111311;--foreground:#111311;
  --muted-foreground:#646d67;--border:#e3e7e4;--ring:var(--fy-600);
  --fy-faint:#6c756f;--fy-hatch:#8d9a92;--fy-text:var(--fy-800);--fy-mark:var(--fy-700);--fy-strong:var(--fy-950);
  --fy-line:var(--fy-950);--fy-soft:var(--fy-100);
  --fy-amber:#b06d0a;--fy-amber-bg:#fdf3e2;--fy-rose:#c23b3b;--fy-rose-bg:#fdeceb;
  --fy-shadow:0 1px 2px rgb(19 26 21/.04),0 8px 24px -12px rgb(19 26 21/.10);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(19 26 21/.35);
  --fy-deep:color-mix(in srgb,var(--fy-950) 55%,#000);--fy-swirl:color-mix(in srgb,var(--fy-400) 18%,transparent);
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fy-root.fy-dark{
  --background:#0a0e0b;--muted:#111311;--card:#181b18;--card-foreground:#e7eee9;--foreground:#e7eee9;
  --muted-foreground:#9ba69f;--border:#243029;--fy-faint:#8d9891;--fy-hatch:#5f6d65;
  --fy-text:#DBFA52;--fy-mark:#DBFA52;--fy-strong:#DBFA52;
  --fy-line:color-mix(in oklab,#DBFA52 55%,transparent);--fy-soft:color-mix(in oklab,var(--fy-a) 24%,#181b18);
  --fy-amber:#f0b45a;--fy-amber-bg:rgb(240 180 90/.12);--fy-rose:#f39191;--fy-rose-bg:rgb(243 145 145/.12);
  --fy-shadow:0 1px 2px rgb(0 0 0/.3),0 14px 30px -16px rgb(0 0 0/.7);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.8);color-scheme:dark;
}
.fy-root *,.fy-root *::before,.fy-root *::after{box-sizing:border-box}
.fy-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fy-600)}
.fy-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--fy-hatch) 55%,transparent) transparent}
.fy-primary{color:#111311;background:#DBFA52}
.fy-primary:hover{filter:brightness(0.95)}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--fy-line)}
.fy-ghost:hover{background:var(--fy-soft)}
.fy-hero{color:#f1f8f3;background:linear-gradient(135deg,#183f28 0%,#0b1a10 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--fy-950) 70%,transparent)}
.fy-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 80% at 100% 100%,rgb(219 250 82/.22),transparent 60%)}
.fy-swirl{position:relative;isolation:isolate;overflow:hidden;color:#eef6f1;background:#0c1c12}
.fy-swirl::before{content:"";position:absolute;inset:-40%;z-index:-1;background:
  repeating-radial-gradient(circle at 78% 70%,transparent 0 14px,var(--fy-swirl) 15px 16px),
  radial-gradient(70% 60% at 85% 85%,var(--fy-700),transparent 70%),
  radial-gradient(60% 50% at 10% 0%,var(--fy-950),transparent 70%)}
.fy-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2.4px,transparent 2.4px 8px);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-hatch) 35%,transparent)}
.fy-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"s1 s2" "s3 s4" "an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fy-side{display:contents}
@media (min-width:768px){.fy-grid{gap:16px;grid-template-areas:"s1 s2" "s3 s4" "an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fy-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
    "s1 s1 s1 s2 s2 s2 s3 s3 s3 s4 s4 s4" "an an an an an an re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fy-grid{flex:1}
  .fy-side{display:flex;flex-direction:column;gap:16px;grid-area:sd;min-width:0}
  .fy-side>.fy-grow{flex:1}
}
`;

const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.06 } },
  exit: { opacity: 0, y: 10, transition: { duration: 0.16, ease: E_IN } },
};
const cardV: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.99 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: E_OUT } },
};

/* ------------------------------------------------------------------ atoms */

function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-extrabold tracking-tight ${className}`}>
      <span>Rentlo</span>
      <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#DBFA52] ring-1 ring-black/20" />
    </span>
  );
}

function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full bg-[#111311] font-bold text-[#DBFA52]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }}
    >
      {initials(name)}
    </span>
  );
}

function Magnetic({ children, className = "", onClick }: { children: ReactNode; className?: string; onClick: () => void }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });
  return (
    <motion.button
      type="button"
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.22);
        my.set((e.clientY - r.top - r.height / 2) * 0.25);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={`fy-focus inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[14px] font-bold transition-all cursor-pointer ${className}`}
    >
      {children}
    </motion.button>
  );
}

function useCountUp(to: number) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration: 0.9,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    return () => c.stop();
  }, [to, reduce]);
  return v;
}

function CountUp({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const v = useCountUp(value);
  return (
    <>
      {prefix}
      {Math.round(v).toLocaleString("en-IN")}
      {suffix}
    </>
  );
}

function Card({ children, className = "", area, lift }: { children: ReactNode; className?: string; area?: string; lift?: boolean }) {
  return (
    <motion.section
      variants={cardV}
      whileHover={lift ? { y: -3, transition: { duration: 0.35, ease: E_OUT } } : undefined}
      style={area ? { gridArea: area } : undefined}
      className={`relative min-w-0 rounded-[20px] bg-[var(--card)] p-[18px] shadow-[var(--fy-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </motion.section>
  );
}

function StatCard({
  title,
  value,
  prefix = "",
  note,
  trend,
  hero,
  area,
  onOpen,
}: {
  title: string;
  value: number;
  prefix?: string;
  note: string;
  trend?: string;
  hero?: boolean;
  area: string;
  onOpen: () => void;
}) {
  return (
    <Card area={area} lift className={`flex min-h-[150px] flex-col xl:min-h-[164px] ${hero ? "fy-hero" : ""}`}>
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="text-[14px] font-semibold tracking-[-0.015em] sm:text-[16px]">{title}</h2>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Inspect ${title}`}
          className={`fy-focus grid h-[32px] w-[32px] flex-none place-items-center rounded-full transition-transform duration-300 hover:rotate-45 cursor-pointer ${
            hero ? "bg-[#DBFA52] text-[#111311]" : "shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-[#111311] hover:text-[#DBFA52]"
          }`}
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
      <p className="mb-2 mt-auto pt-3 text-[34px] font-extrabold leading-none tracking-[-0.04em] sm:text-[42px]">
        <CountUp value={value} prefix={prefix} />
      </p>
      <p className={`flex items-center gap-2 text-[11.5px] sm:text-[12.5px] ${hero ? "text-[#DBFA52]" : "text-[var(--muted-foreground)]"}`}>
        {trend ? (
          <span className="inline-flex items-center gap-px rounded-[5px] px-1.5 py-0.5 text-[10px] font-bold shadow-[inset_0_0_0_1px_currentColor]">
            {trend}
            <ChevronUp className="h-2.5 w-2.5" strokeWidth={2.6} />
          </span>
        ) : null}
        {note}
      </p>
    </Card>
  );
}

function BarsCard({ dailyActivity }: { dailyActivity: { d: string; full: string; count: number; v: number }[] }) {
  const [sel, setSel] = useState(Math.max(0, dailyActivity.length - 1));
  const bars = dailyActivity.length
    ? dailyActivity
    : [
        { d: "S", full: "Sunday", count: 0, v: 20 },
        { d: "M", full: "Monday", count: 0, v: 20 },
        { d: "T", full: "Tuesday", count: 0, v: 20 },
        { d: "W", full: "Wednesday", count: 0, v: 20 },
        { d: "T", full: "Thursday", count: 0, v: 20 },
        { d: "F", full: "Friday", count: 0, v: 20 },
        { d: "S", full: "Saturday", count: 0, v: 20 },
      ];
  const active = bars[sel] || bars[0];

  return (
    <Card area="an" className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[18px] font-bold tracking-[-0.02em]">7-Day Platform Activity</h2>
        <span className="rounded-full bg-[#DBFA52] px-3 py-1 font-mono text-[11px] font-bold text-[#111311]">
          {active.full}: {active.count} events
        </span>
      </div>
      <ol className="mt-5 grid min-h-[170px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[150px]">
        {bars.map((bar, i) => {
          const isSel = sel === i;
          return (
            <li key={`${bar.full}-${i}`} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
              <button
                type="button"
                onPointerEnter={() => setSel(i)}
                onClick={() => setSel(i)}
                style={{ height: `${bar.v}%` }}
                className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full cursor-pointer"
              >
                <span
                  className={`absolute inset-0 rounded-[inherit] transition-all ${
                    bar.count === 0
                      ? "fy-hatch"
                      : isSel
                      ? "bg-[#DBFA52]"
                      : "bg-[var(--fy-700)]"
                  }`}
                />
              </button>
              <span className={`text-center text-xs ${isSel ? "font-extrabold" : "text-[var(--fy-faint)]"}`}>
                {bar.d}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function Gauge({ summary }: { summary: AdminOverviewData["summary"] }) {
  const total = Math.max(1, summary.totalBookings);
  const completedPct = Math.round((summary.completedRentals / total) * 100);
  const activePct = Math.round((summary.activeRentals / total) * 100);
  const D = "M32 120a98 98 0 0 1 196 0";

  return (
    <div className="relative mx-auto mt-3 grid w-full max-w-[290px] flex-1 place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <path d={D} pathLength={100} fill="none" strokeWidth={40} strokeLinecap="round" style={{ stroke: "var(--muted)" }} />
        <path
          d={D}
          pathLength={100}
          fill="none"
          strokeWidth={40}
          strokeLinecap="round"
          strokeDasharray={`${completedPct} 100`}
          style={{ stroke: "var(--fy-700)" }}
        />
        <path
          d={D}
          pathLength={100}
          fill="none"
          strokeWidth={40}
          strokeLinecap="round"
          strokeDasharray={`${activePct} 100`}
          strokeDashoffset={-completedPct}
          style={{ stroke: "#DBFA52" }}
        />
      </svg>
      <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[40px] font-extrabold leading-none tracking-[-0.05em]">{completedPct}%</span>
        <span className="mt-1 text-[12px] text-[var(--muted-foreground)]">Completed Rentals</span>
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- sidebar */

function Sidebar({
  view,
  onGo,
  totalItems,
  activeRentals,
  vaultLiability,
}: {
  view: AdminView;
  onGo: (v: AdminView) => void;
  totalItems: number;
  activeRentals: number;
  vaultLiability: number;
}) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Partial<Record<AdminView, HTMLButtonElement | null>>>({});
  const lastY = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = refs.current[view];
    const rail = scope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (lastY.current === null || reduce) {
      run(rail, { y, opacity: 1 }, { duration: 0 });
    } else {
      run(rail, { y }, { duration: 0.45, ease: E_INOUT });
    }
    lastY.current = y;
  }, [view, reduce, run, scope]);

  return (
    <aside className="fy-scroll hidden h-full w-[236px] flex-none flex-col overflow-y-auto rounded-[26px] bg-[var(--muted)] pb-[18px] pt-[22px] lg:flex xl:w-[258px]">
      <div className="flex items-center justify-between px-[24px]">
        <Logo className="text-[22px]" />
        <span className="rounded-full bg-[#111311] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#DBFA52]">
          ADMIN
        </span>
      </div>

      <div className="relative mt-8">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[1] h-10 w-[5px] rounded-r-md bg-[#DBFA52] opacity-0" />
        {NAV_GROUPS.map((g, gi) => (
          <nav key={g.id} className={gi ? "mt-5" : ""}>
            <p className="px-7 pb-3 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
              {g.label}
            </p>
            <ul>
              {g.items.map((n) => {
                const on = n.id === view;
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button
                      ref={(el) => {
                        refs.current[n.id] = el;
                      }}
                      type="button"
                      onClick={() => onGo(n.id)}
                      className={`relative flex w-full items-center gap-3.5 px-7 py-2.5 text-left text-[15px] transition-colors cursor-pointer ${
                        on ? "font-bold text-[var(--foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <Icon className={`h-[20px] w-[20px] flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.8} />
                      {n.label}
                      {n.id === "products" && (
                        <span className="ml-auto rounded-md bg-[#111311] px-2 py-0.5 font-mono text-[10px] font-bold text-[#DBFA52]">
                          {totalItems}
                        </span>
                      )}
                      {n.id === "activity" && activeRentals > 0 && (
                        <span className="ml-auto rounded-md bg-[#DBFA52] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                          {activeRentals}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>

      <div className="fy-swirl mx-[18px] mt-auto rounded-[20px] p-4">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[#DBFA52] text-[#111311]">
          <Wallet size={14} />
        </span>
        <p className="mt-3 text-[13px] text-white/75">Host Vault Balance</p>
        <p className="mt-0.5 font-mono text-[22px] font-extrabold text-[#DBFA52]">
          {fmtINR(vaultLiability)}
        </p>
        <button
          type="button"
          onClick={() => onGo("users")}
          className="mt-4 block w-full rounded-full bg-[#DBFA52] py-2 text-center text-[12px] font-bold text-[#111311] cursor-pointer"
        >
          Inspect Vault Ledger
        </button>
      </div>
    </aside>
  );
}

/* --------------------------------------------------------------- component */

export default function RentloAdminDashboard({
  data,
  loading = false,
  lastSyncedAt,
  onRefresh,
  onToggleListing,
  onLock,
  apiUrl,
  accent: accentProp = "#1d7347",
  theme: themeProp = "light",
  className = "",
}: RentloAdminDashboardProps) {
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [accent, setAccent] = useState(accentProp);
  const [view, setView] = useState<AdminView>("dashboard");
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [tray, setTray] = useState(false);
  const bellRef = useRef<HTMLButtonElement | null>(null);

  const dark = theme === "dark";
  const q = query.trim().toLowerCase();

  const summary = data?.summary ?? {
    totalUsers: 0,
    totalListings: 0,
    liveListings: 0,
    rentedListings: 0,
    totalBookings: 0,
    confirmedRentals: 0,
    activeRentals: 0,
    completedRentals: 0,
    grossRevenue: 0,
    platformCommission: 0,
    depositsHeld: 0,
    vaultLiability: 0,
    withdrawnAmount: 0,
    couponsRedeemed: 0,
    openDisputes: 0,
  };

  const filteredListings = (data?.listings || []).filter((l) => {
    if (catFilter !== "all" && l.category !== catFilter) return false;
    if (!q) return true;
    return `${l.title} ${l.itemCode} ${l.category} ${l.owner?.name || ""}`.toLowerCase().includes(q);
  });

  const filteredBookings = (data?.bookings || []).filter((b) => {
    if (!q) return true;
    return `${b.listing?.title || ""} ${b.listing?.itemCode || ""} ${b.renter?.name || ""} ${b.owner?.name || ""} ${b.status}`.toLowerCase().includes(q);
  });

  const filteredUsers = (data?.users || []).filter((u) => {
    if (!q) return true;
    return `${u.name} ${u.email} ${u.userCode || ""}`.toLowerCase().includes(q);
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className={`fy-root ${dark ? "fy-dark" : ""} w-full ${className}`} style={{ "--fy-a": accent } as CSSProperties}>
        <style>{STYLE}</style>
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-[14px] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
          <Sidebar
            view={view}
            onGo={setView}
            totalItems={summary.totalListings}
            activeRentals={summary.activeRentals}
            vaultLiability={summary.vaultLiability}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            {/* Top Header */}
            <header className="relative z-30 flex items-center gap-2 rounded-[22px] bg-[var(--muted)] p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3">
              <div className="flex items-center gap-2 lg:hidden">
                <Logo className="text-[18px]" />
              </div>

              <div className="relative min-w-0 flex-1 sm:max-w-[400px]">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search users, item IDs, bookings..."
                  className="h-11 w-full rounded-full bg-[var(--card)] pl-11 pr-4 text-[14px] text-[var(--foreground)] outline-none placeholder:text-[var(--fy-faint)]"
                />
              </div>

              <div className="ml-auto flex items-center gap-2">
                {lastSyncedAt && (
                  <span className="hidden md:inline-block font-mono text-[11px] text-[var(--muted-foreground)]">
                    Synced {lastSyncedAt.toLocaleTimeString()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onRefresh}
                  aria-label="Refresh telemetry"
                  className="fy-focus grid h-10 w-10 place-items-center rounded-full bg-[var(--card)] cursor-pointer"
                >
                  <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme(dark ? "light" : "dark")}
                  aria-label="Toggle theme"
                  className="fy-focus grid h-10 w-10 place-items-center rounded-full bg-[var(--card)] cursor-pointer"
                >
                  {dark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
                <div className="relative">
                  <button
                    ref={bellRef}
                    type="button"
                    onClick={() => setTray((o) => !o)}
                    aria-label="Recent platform notifications"
                    className="fy-focus relative grid h-10 w-10 place-items-center rounded-full bg-[var(--card)] cursor-pointer"
                  >
                    <Bell size={16} />
                    {(data?.notifications?.length || 0) > 0 && (
                      <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#DBFA52] ring-2 ring-[var(--card)]" />
                    )}
                  </button>
                  {tray && (
                    <div className="fixed inset-x-3 top-[76px] z-50 rounded-[20px] bg-[var(--card)] p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[340px]">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-bold text-[14px]">Live Platform Events</span>
                        <button type="button" onClick={() => setTray(false)} className="text-[12px] cursor-pointer">
                          <X size={15} />
                        </button>
                      </div>
                      <ul className="flex max-h-[300px] flex-col gap-2 overflow-y-auto">
                        {(data?.notifications || []).slice(0, 12).map((n) => (
                          <li key={n._id} className="rounded-xl bg-[var(--muted)] p-2.5 text-[12px]">
                            <div className="font-bold">{n.title}</div>
                            <div className="text-[var(--muted-foreground)]">{n.message}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onLock}
                  title="Lock Admin Portal"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3.5 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
                >
                  <Lock size={13} /> Lock
                </button>
              </div>
            </header>

            {/* Main Scroll Area */}
            <main className="fy-scroll min-w-0 flex-1 rounded-[22px] bg-[var(--muted)] px-3 pb-24 pt-5 sm:rounded-[26px] sm:px-6 lg:min-h-0 lg:overflow-y-auto lg:pb-6">
              <AnimatePresence mode="wait">
                <motion.div key={view} variants={viewV} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-5">
                  {view === "dashboard" && (
                    <>
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <h1 className="text-[28px] font-extrabold tracking-tight sm:text-[34px]">
                            Rentlo Command Center
                          </h1>
                          <p className="text-[14px] text-[var(--muted-foreground)]">
                            Real-time revenue, commission math (2% daily / 20% monthly), user activity &amp; inventory monitor.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Magnetic className="fy-primary" onClick={onRefresh}>
                            <RefreshCw size={15} /> Sync Live Data
                          </Magnetic>
                          <Magnetic className="fy-ghost" onClick={() => setView("products")}>
                            <Box size={15} /> Monitor Products
                          </Magnetic>
                        </div>
                      </div>

                      <div className="fy-grid">
                        <StatCard
                          area="s1"
                          hero
                          title="Gross Volume Collected"
                          value={summary.grossRevenue}
                          prefix="₹"
                          trend={`${summary.totalBookings} bookings`}
                          note="Total checkout volume"
                          onOpen={() => setView("activity")}
                        />
                        <StatCard
                          area="s2"
                          title="Platform Commission"
                          value={summary.platformCommission}
                          prefix="₹"
                          trend="2% / 20%"
                          note={`Deposits held: ${fmtINR(summary.depositsHeld)}`}
                          onOpen={() => setView("users")}
                        />
                        <StatCard
                          area="s3"
                          title="Total Users"
                          value={summary.totalUsers}
                          note={`Vault liability: ${fmtINR(summary.vaultLiability)}`}
                          onOpen={() => setView("users")}
                        />
                        <StatCard
                          area="s4"
                          title="Hosted Gear"
                          value={summary.totalListings}
                          note={`${summary.liveListings} live · ${summary.rentedListings} rented`}
                          onOpen={() => setView("products")}
                        />

                        <BarsCard dailyActivity={data?.dailyActivity || []} />

                        <Card area="re" className="flex flex-col justify-between">
                          <div>
                            <h2 className="text-[18px] font-bold">Money &amp; Vault Flow</h2>
                            <div className="mt-4 flex flex-col gap-2.5 text-[13px]">
                              <div className="flex justify-between">
                                <span className="text-[var(--muted-foreground)]">Host Vault Balance</span>
                                <span className="font-mono font-bold">{fmtINR(summary.vaultLiability)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[var(--muted-foreground)]">UPI / Bank Withdrawn</span>
                                <span className="font-mono font-bold">{fmtINR(summary.withdrawnAmount)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[var(--muted-foreground)]">1:1 Gift Cards Redeemed</span>
                                <span className="font-mono font-bold">{fmtINR(summary.couponsRedeemed)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[var(--muted-foreground)]">Security Deposits Held</span>
                                <span className="font-mono font-bold">{fmtINR(summary.depositsHeld)}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setView("users")}
                            className="mt-4 w-full rounded-full bg-[#111311] py-2.5 text-[13px] font-bold text-[#DBFA52] cursor-pointer"
                          >
                            View Full Vault Ledger
                          </button>
                        </Card>

                        <div className="fy-side">
                          <Card area="pr" className="fy-grow flex flex-col">
                            <div className="flex items-center justify-between">
                              <h2 className="text-[18px] font-bold">Product Categories</h2>
                              <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                                {data?.categoryBreakdown?.length || 0} types
                              </span>
                            </div>
                            <ul className="mt-4 flex flex-col gap-2.5">
                              {(data?.categoryBreakdown || []).slice(0, 6).map((c) => (
                                <li key={c.category} className="flex items-center justify-between rounded-xl bg-[var(--muted)] px-3 py-2 text-[13px]">
                                  <span className="font-semibold capitalize">{c.category}</span>
                                  <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                                    {c.count} total · {c.rented} rented
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </Card>

                          <div style={{ gridArea: "tr" }} className="fy-swirl flex min-h-[180px] flex-col justify-between rounded-[20px] p-5 shadow-[var(--fy-shadow)]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[16px]">Live Rental Pulse</span>
                              <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                                LIVE
                              </span>
                            </div>
                            <div className="my-2 grid grid-cols-3 gap-2 text-center">
                              <div className="rounded-xl bg-white/10 p-2">
                                <div className="font-mono text-[20px] font-extrabold text-[#DBFA52]">{summary.confirmedRentals}</div>
                                <div className="text-[10px] text-white/75">Confirmed</div>
                              </div>
                              <div className="rounded-xl bg-white/10 p-2">
                                <div className="font-mono text-[20px] font-extrabold text-[#DBFA52]">{summary.activeRentals}</div>
                                <div className="text-[10px] text-white/75">Active</div>
                              </div>
                              <div className="rounded-xl bg-white/10 p-2">
                                <div className="font-mono text-[20px] font-extrabold text-white">{summary.completedRentals}</div>
                                <div className="text-[10px] text-white/75">Completed</div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setView("activity")}
                              className="w-full rounded-full bg-[#DBFA52] py-2 text-[12px] font-bold text-[#111311] cursor-pointer"
                            >
                              Inspect All Bookings
                            </button>
                          </div>
                        </div>

                        <Card area="tm">
                          <div className="flex items-center justify-between">
                            <h2 className="text-[18px] font-bold">Newest Members</h2>
                            <button type="button" onClick={() => setView("users")} className="text-[12px] font-bold underline cursor-pointer">
                              All users →
                            </button>
                          </div>
                          <ul className="mt-4 flex flex-col gap-3">
                            {(data?.users || []).slice(0, 5).map((u) => (
                              <li key={u._id} className="flex items-center gap-3">
                                <Avatar name={u.name} size={38} />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[14px] font-bold">{u.name}</div>
                                  <div className="truncate font-mono text-[11px] text-[var(--muted-foreground)]">
                                    {u.userCode || "MEMBER"} · {u.email}
                                  </div>
                                </div>
                                <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111311]">
                                  {u.rentalPoints || 0} pts
                                </span>
                              </li>
                            ))}
                          </ul>
                        </Card>

                        <Card area="pg" className="flex flex-col">
                          <h2 className="text-[18px] font-bold">Rental Lifecycle Split</h2>
                          <Gauge summary={summary} />
                          <div className="mt-4 flex flex-wrap justify-center gap-4 text-[12px] text-[var(--muted-foreground)]">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-3 w-3 rounded-full bg-[var(--fy-700)]" /> Completed ({summary.completedRentals})
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-3 w-3 rounded-full bg-[#DBFA52]" /> Active ({summary.activeRentals})
                            </span>
                          </div>
                        </Card>
                      </div>
                    </>
                  )}

                  {view === "products" && (
                    <>
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <h1 className="text-[28px] font-extrabold tracking-tight">Products &amp; Categories</h1>
                          <p className="text-[14px] text-[var(--muted-foreground)]">
                            Monitor all {filteredListings.length} hosted items, pricing models, and Live/Off-Rent visibility.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {["all", ...(data?.categoryBreakdown || []).map((c) => c.category)].map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCatFilter(cat)}
                              className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold capitalize cursor-pointer ${
                                catFilter === cat
                                  ? "bg-[#111311] text-[#DBFA52]"
                                  : "bg-[var(--card)] text-[var(--muted-foreground)]"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {filteredListings.map((item) => (
                          <Card key={item._id} className="flex flex-col justify-between gap-3">
                            <div className="flex items-start gap-3">
                              {item.images?.[0] && (
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="h-14 w-14 rounded-xl object-cover shrink-0 bg-[var(--muted)]"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded-full bg-[#111311] px-2 py-0.5 font-mono text-[10px] font-bold text-[#DBFA52]">
                                    {item.itemCode || "ITEM"}
                                  </span>
                                  <span className="rounded-full bg-[var(--muted)] px-2 py-0.5 text-[10px] font-bold uppercase">
                                    {item.category}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      item.status === "RENTED"
                                        ? "bg-amber-500/20 text-amber-600"
                                        : item.isPublished
                                        ? "bg-[#DBFA52] text-[#111311]"
                                        : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                                    }`}
                                  >
                                    {item.status === "RENTED" ? "RENTED" : item.isPublished ? "LIVE" : "OFF-RENT"}
                                  </span>
                                </div>
                                <h3 className="mt-1 truncate text-[15px] font-bold">{item.title}</h3>
                                <p className="text-[12px] text-[var(--muted-foreground)]">
                                  Host: {item.owner?.name || "Owner"} ({item.owner?.userCode || "—"})
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-[12px]">
                              <div className="font-mono font-bold">
                                {item.pricingModel === "month"
                                  ? `${fmtINR(item.pricePerMonth)}/mo (20%)`
                                  : `${fmtINR(item.pricePerDay)}/day (2%)`}
                              </div>
                              <button
                                type="button"
                                onClick={() => onToggleListing(item._id)}
                                className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)] px-3 py-1.5 font-bold cursor-pointer hover:bg-[#DBFA52] hover:text-[#111311]"
                              >
                                {item.isPublished ? <EyeOff size={12} /> : <Eye size={12} />}
                                {item.isPublished ? "Set Off-Rent" : "Set Live"}
                              </button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}

                  {view === "activity" && (
                    <>
                      <div>
                        <h1 className="text-[28px] font-extrabold tracking-tight">Activity &amp; Rental Feed</h1>
                        <p className="text-[14px] text-[var(--muted-foreground)]">
                          Every booking, Razorpay checkout, QR handover/return scan, and extension request.
                        </p>
                      </div>

                      <div className="grid gap-3">
                        {filteredBookings.map((b) => (
                          <Card key={b._id} className="flex flex-wrap items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-[#111311] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#DBFA52]">
                                  {b.status}
                                </span>
                                {b.returnRequested && b.status === "ACTIVE" && (
                                  <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111311]">
                                    RETURN QR READY
                                  </span>
                                )}
                                <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                                  {b.listing?.itemCode || ""} · {new Date(b.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <h3 className="mt-1 text-[16px] font-bold">{b.listing?.title || "Rental Item"}</h3>
                              <p className="text-[12px] text-[var(--muted-foreground)]">
                                Renter: <strong>{b.renter?.name || "—"}</strong> → Host: <strong>{b.owner?.name || "—"}</strong>
                                {b.razorpayPaymentId ? ` · Razorpay: ${b.razorpayPaymentId}` : ""}
                              </p>
                            </div>
                            <div className="text-right font-mono">
                              <div className="text-[18px] font-extrabold">{fmtINR(b.totalAmount)}</div>
                              <div className="text-[11px] text-[var(--muted-foreground)]">
                                Deposit: {fmtINR(b.depositAmount)} · {b.durationType || "day"}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}

                  {view === "users" && (
                    <>
                      <div>
                        <h1 className="text-[28px] font-extrabold tracking-tight">Users, Eco-Points &amp; Vault Ledger</h1>
                        <p className="text-[14px] text-[var(--muted-foreground)]">
                          Full member directory ({filteredUsers.length}) and Vault payouts / gift card redemptions.
                        </p>
                      </div>

                      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                        <Card>
                          <h2 className="text-[18px] font-bold">Registered Users</h2>
                          <div className="mt-4 flex flex-col gap-3">
                            {filteredUsers.map((u) => (
                              <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--muted)] p-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <Avatar name={u.name} size={40} />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-[14px] truncate">{u.name}</span>
                                      <span className="rounded bg-[#111311] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#DBFA52]">
                                        {u.userCode || "USR"}
                                      </span>
                                      <span className="rounded bg-[var(--card)] px-1.5 py-0.5 font-mono text-[10px] uppercase">
                                        {u.authProvider || "manual"}
                                      </span>
                                    </div>
                                    <div className="truncate font-mono text-[11px] text-[var(--muted-foreground)]">
                                      {u.email}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 font-mono text-[12px]">
                                  <span>Vault: <strong>{fmtINR(u.walletBalance)}</strong></span>
                                  <span className="rounded-full bg-[#DBFA52] px-2.5 py-0.5 font-bold text-[#111311]">
                                    {u.rentalPoints || 0} pts
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card>

                        <Card>
                          <h2 className="text-[18px] font-bold">Vault Transactions</h2>
                          <div className="mt-4 flex flex-col gap-2.5">
                            {(data?.transactions || []).slice(0, 25).map((tx) => (
                              <div key={tx._id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--muted)] p-3 text-[12px]">
                                <div className="min-w-0">
                                  <div className="font-bold truncate">{tx.description || tx.type}</div>
                                  <div className="font-mono text-[10px] text-[var(--muted-foreground)]">
                                    {tx.user?.name || "User"} · {new Date(tx.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                                <span
                                  className={`font-mono font-extrabold shrink-0 ${
                                    Number(tx.amount) >= 0 ? "text-emerald-600" : "text-rose-500"
                                  }`}
                                >
                                  {Number(tx.amount) >= 0 ? "+" : "−"}
                                  {fmtINR(Math.abs(Number(tx.amount || 0)))}
                                </span>
                              </div>
                            ))}
                          </div>
                        </Card>
                      </div>
                    </>
                  )}

                  {view === "settings" && (
                    <>
                      <div>
                        <h1 className="text-[28px] font-extrabold tracking-tight">Admin Portal Settings</h1>
                        <p className="text-[14px] text-[var(--muted-foreground)]">
                          Customize theme, accent color, and manage your isolated admin session.
                        </p>
                      </div>
                      <Card className="max-w-2xl flex flex-col gap-6">
                        <div>
                          <p className="text-[13px] font-bold text-[var(--muted-foreground)]">Theme</p>
                          <div className="mt-2 flex gap-2">
                            {(["light", "dark"] as Theme[]).map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTheme(t)}
                                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold capitalize cursor-pointer ${
                                  theme === t ? "bg-[#111311] text-[#DBFA52]" : "bg-[var(--muted)]"
                                }`}
                              >
                                {t === "light" ? <Sun size={14} /> : <Moon size={14} />} {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[13px] font-bold text-[var(--muted-foreground)]">Accent Palette</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {ACCENTS.map((a) => (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => setAccent(a.hex)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold cursor-pointer ${
                                  accent === a.hex ? "bg-[#111311] text-[#DBFA52]" : "bg-[var(--muted)]"
                                }`}
                              >
                                <span className="h-3.5 w-3.5 rounded-full" style={{ background: a.hex }} />
                                {a.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl bg-[var(--muted)] p-4 font-mono text-[12px]">
                          <div>Connected Backend: {apiUrl}</div>
                          <div className="mt-1 text-[var(--muted-foreground)]">
                            Standalone deployment — zero links from app or landing.
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={onLock}
                            className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-[13px] font-bold text-white cursor-pointer"
                          >
                            <Lock size={14} /> Lock Admin Session
                          </button>
                        </div>
                      </Card>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 lg:hidden">
          <ul className="grid w-full max-w-[380px] grid-cols-5 gap-1 rounded-full bg-[#111311] p-1.5 text-white shadow-xl">
            {NAV.map((n) => {
              const Icon = n.icon;
              const on = view === n.id;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setView(n.id)}
                    className={`flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      on ? "bg-[#DBFA52] text-[#111311]" : "text-white/75"
                    }`}
                  >
                    <Icon size={17} />
                    <span>{n.label.split(" ")[0]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </MotionConfig>
  );
}

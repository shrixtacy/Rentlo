import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Compass, Package, MessageSquare, Trophy, Wallet, ArrowRight, Sparkles, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/explore', icon: Compass, label: 'Explore' },
  { to: '/rentals', icon: Package, label: 'Rentals & QR' },
  { to: '/messages', icon: MessageSquare, label: 'Messages & Meet' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/wallet', icon: Wallet, label: 'Rentlo Vault' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isImageAvatar =
    typeof user?.avatar === 'string' &&
    (user.avatar.startsWith('http') || user.avatar.startsWith('data:'));

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-[#111311]/8 px-4 py-6 z-30">
      <div className="mb-8 px-2">
        <h1 className="text-[22px] font-extrabold text-[#111311] tracking-tight flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#DBFA52] text-[#111311]">
            <Sparkles size={14} />
          </span>
          Rentlo
        </h1>
        <p className="text-[11px] font-medium text-[#6B6E68] mt-0.5">Borrow &amp; Lend Nearby</p>
      </div>

      <nav className="flex-1 flex flex-col gap-1.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[14px] transition-all',
                isActive
                  ? 'font-bold text-white bg-[#111311] shadow-sm'
                  : 'font-medium text-[#6B6E68] hover:bg-[#F4F4EE] hover:text-[#111311]',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-[#DBFA52]' : ''} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => navigate('/listings/create')}
          className="w-full flex items-center justify-between rounded-full bg-[#DBFA52] px-4 py-2.5 text-[14px] font-bold text-[#111311] transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          <span>Host an item</span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111311] text-white">
            <ArrowRight size={14} />
          </span>
        </button>

        {/* Profile Button */}
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="w-full flex items-center gap-2.5 rounded-[18px] bg-[#F4F4EE] p-2.5 text-left hover:bg-[#EAEBE2] cursor-pointer"
        >
          {isImageAvatar ? (
            <img
              src={user.avatar}
              alt={user?.name}
              className="h-9 w-9 rounded-full object-cover border border-[#111311]/15 shrink-0"
            />
          ) : (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111311] text-[12px] font-extrabold text-[#DBFA52]">
              {user?.name?.slice(0, 2).toUpperCase() || 'RL'}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-bold text-[#111311] truncate">{user?.name || 'Profile'}</div>
            <div className="text-[11px] text-[#6B6E68] flex items-center gap-1 truncate">
              <MapPin size={10} /> {user?.address?.city || 'Set location'}
            </div>
          </div>
        </button>
      </div>
    </aside>
  );
}

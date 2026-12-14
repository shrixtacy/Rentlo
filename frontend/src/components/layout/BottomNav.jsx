import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Package, MessageSquare, Trophy } from 'lucide-react';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/explore', icon: Compass, label: 'Explore' },
  { to: '/rentals', icon: Package, label: 'Rentals' },
  { to: '/messages', icon: MessageSquare, label: 'Chat' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
];

export default function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <div
        data-tour="bottom-nav"
        className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#111311] shadow-[0_14px_36px_-6px_rgba(17,19,17,0.45)] border border-white/10 p-1.5"
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              [
                'inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 text-[12px] font-extrabold',
                isActive
                  ? 'bg-[#DBFA52] text-[#111311] px-4 py-2.5 shadow-sm'
                  : 'text-white/75 hover:text-white p-2.5',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
                {isActive && <span className="whitespace-nowrap">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

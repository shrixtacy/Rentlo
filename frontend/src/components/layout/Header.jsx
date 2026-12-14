import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Header() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isImageAvatar =
    typeof user?.avatar === 'string' &&
    (user.avatar.startsWith('http') || user.avatar.startsWith('data:'));
  const initials =
    (!isImageAvatar && user?.avatar) || user?.name?.slice(0, 2).toUpperCase() || 'RL';

  return (
    <header
      style={{ paddingTop: 'calc(0.65rem + env(safe-area-inset-top))' }}
      className="lg:hidden fixed top-0 inset-x-0 z-40 bg-[#F4F4EE]/95 backdrop-blur-md px-3 sm:px-4 pb-2.5 flex items-center justify-between gap-2 border-b border-[#111311]/6"
    >
      {/* Profile Icon & Button -> Opens /profile */}
      <button
        type="button"
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2 cursor-pointer text-left min-w-0 flex-1"
        aria-label="Open profile and location settings"
      >
        {isImageAvatar ? (
          <img
            src={user.avatar}
            alt={user?.name || 'Profile'}
            className="h-10 w-10 rounded-full object-cover border-2 border-[#111311] shrink-0"
          />
        ) : (
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBFA52] text-[13px] font-extrabold text-[#111311] border-2 border-[#111311]">
            {initials}
          </span>
        )}
        <div className="min-w-0">
          <div className="text-[13px] font-extrabold text-[#111311] leading-tight truncate">
            {user?.name?.split(' ')[0] || 'Profile'}
          </div>
          <div className="text-[11px] font-medium text-[#6B6E68] leading-tight flex items-center gap-1 truncate max-w-[115px] sm:max-w-[180px]">
            <MapPin size={10} className="shrink-0" />
            <span className="truncate">{user?.address?.city || 'Set location'}</span>
          </div>
        </div>
      </button>

      <div className="flex items-center gap-1.5 shrink-0">
        <NotificationBell />
        <button
          type="button"
          onClick={() => navigate('/listings/create')}
          className="inline-flex items-center gap-1 rounded-full bg-[#111311] px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-[12px] font-bold text-white cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus size={13} className="text-[#DBFA52] shrink-0" />
          <span>Host item</span>
        </button>
      </div>
    </header>
  );
}

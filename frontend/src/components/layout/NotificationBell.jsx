import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Video, MessageSquare, Package, MapPin, Clock, ArrowRight } from 'lucide-react';
import api from '../../lib/api';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

export default function NotificationBell() {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const boxRef = useRef(null);

  const load = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/notifications');
      setItems(res.data?.data?.notifications || []);
      setUnread(res.data?.data?.unreadCount || 0);
    } catch {
      // Ignore fetch errors
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!socket) return;
    const onNotif = (doc) => {
      setItems((prev) => [doc, ...prev].slice(0, 30));
      setUnread((c) => c + 1);
    };
    socket.on('notification', onNotif);
    return () => socket.off('notification', onNotif);
  }, [socket]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const iconFor = (type) => {
    switch (type) {
      case 'NEARBY_ITEM':
        return <MapPin size={14} />;
      case 'CHAT_REQUEST':
        return <MessageSquare size={14} />;
      case 'VIDEO_REQUEST':
        return <Video size={14} />;
      case 'EXTENSION_REQUEST':
      case 'EXTENSION_APPROVED':
      case 'EXTENSION_DECLINED':
        return <Clock size={14} />;
      default:
        return <Package size={14} />;
    }
  };

  const handleItemClick = async (n) => {
    setOpen(false);
    if (!n.isRead) {
      api.patch(`/notifications/${n._id}/read`).catch(() => {});
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setUnread((c) => Math.max(0, c - 1));
    }
    if (n.link) navigate(n.link);
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) load();
        }}
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#111311]/10 text-[#111311] shadow-sm cursor-pointer active:scale-95 transition-transform"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DBFA52] border border-[#111311] px-1 text-[9px] font-extrabold text-[#111311]">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-4 top-[64px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 rounded-[22px] bg-white border border-[#111311]/10 p-3.5 shadow-2xl z-50">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-[#111311]/8">
            <span className="text-[13px] font-extrabold text-[#111311]">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => {
                  api.patch('/notifications/read-all').catch(() => {});
                  setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
                  setUnread(0);
                }}
                className="text-[11px] font-bold text-[#6B6E68] hover:text-[#111311] cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="mt-2 flex flex-col gap-1.5 max-h-72 overflow-y-auto">
            {items.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-[#6B6E68]">
                No notifications yet.
              </p>
            ) : (
              items.slice(0, 5).map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleItemClick(n)}
                  className={`w-full text-left rounded-2xl p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                    n.isRead ? 'bg-[#F4F4EE]/60' : 'bg-[#E9F8B0]/60'
                  }`}
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#111311] text-[#DBFA52]">
                    {iconFor(n.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-extrabold text-[#111311] truncate">
                      {n.title}
                    </div>
                    <div className="text-[11px] text-[#6B6E68] line-clamp-2">{n.message}</div>
                  </div>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/notifications');
            }}
            className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111311] py-2 text-[12px] font-extrabold text-[#DBFA52] cursor-pointer"
          >
            View all notifications <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

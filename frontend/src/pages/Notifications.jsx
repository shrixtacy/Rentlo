import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bell, Video, MessageSquare, Package, MapPin, Clock, CheckCheck } from 'lucide-react';
import api from '../lib/api';
import { ListSkeleton } from '../components/ui/Skeleton';

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setItems(res.data?.data?.notifications || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all').catch(() => {});
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    toast.success('All marked as read');
  };

  const respondExtension = async (bookingId, action, notifId) => {
    try {
      await api.patch(`/bookings/${bookingId}/extend-respond`, { action });
      await api.patch(`/notifications/${notifId}/read`).catch(() => {});
      toast.success(action === 'APPROVE' ? 'Extension approved!' : 'Extension declined');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const iconFor = (type) => {
    switch (type) {
      case 'NEARBY_ITEM':
        return <MapPin size={16} />;
      case 'CHAT_REQUEST':
        return <MessageSquare size={16} />;
      case 'VIDEO_REQUEST':
        return <Video size={16} />;
      case 'EXTENSION_REQUEST':
      case 'EXTENSION_APPROVED':
      case 'EXTENSION_DECLINED':
        return <Clock size={16} />;
      default:
        return <Package size={16} />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#111311] flex items-center gap-2">
            <Bell size={20} /> Notifications
          </h1>
          <p className="text-[12px] text-[#6B6E68]">
            Nearby items, chat &amp; video requests, rental passes, and extension approvals.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-4 py-2 text-[11px] font-bold text-[#DBFA52] cursor-pointer"
        >
          <CheckCheck size={13} /> Mark all read
        </button>
      </div>

      {loading ? (
        <ListSkeleton count={5} />
      ) : items.length === 0 ? (
        <div className="rounded-[26px] bg-white border border-[#111311]/8 p-8 text-center text-[#6B6E68]">
          You&apos;re all caught up!
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((n) => (
            <div
              key={n._id}
              onClick={() => {
                api.patch(`/notifications/${n._id}/read`).catch(() => {});
                if (n.link) navigate(n.link);
              }}
              className={`rounded-[22px] border p-4 shadow-card flex items-start gap-3 cursor-pointer ${
                n.isRead
                  ? 'bg-white border-[#111311]/8'
                  : 'bg-[#E9F8B0]/65 border-[#111311]/15'
              }`}
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111311] text-[#DBFA52]">
                {iconFor(n.type)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-extrabold text-[#111311] truncate">{n.title}</h3>
                  <span className="text-[10px] text-[#6B6E68] shrink-0">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#6B6E68]">{n.message}</p>

                {n.type === 'EXTENSION_REQUEST' && n.metadata?.bookingId && (
                  <div
                    className="mt-2.5 flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => respondExtension(n.metadata.bookingId, 'APPROVE', n._id)}
                      className="rounded-full bg-[#111311] px-3.5 py-1.5 text-[11px] font-bold text-[#DBFA52] cursor-pointer"
                    >
                      Approve (+₹{n.metadata.extraAmount})
                    </button>
                    <button
                      type="button"
                      onClick={() => respondExtension(n.metadata.bookingId, 'DECLINE', n._id)}
                      className="rounded-full border border-[#111311]/15 px-3.5 py-1.5 text-[11px] font-bold text-[#111311] cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

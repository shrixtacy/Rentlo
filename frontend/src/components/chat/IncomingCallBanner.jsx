import React, { useEffect, useState } from 'react';
import { Video, PhoneOff, PhoneIncoming } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import VideoCallModal from './VideoCallModal';

export default function IncomingCallBanner() {
  const { socket } = useSocket();
  const { isAuthenticated } = useAuth();
  const [incoming, setIncoming] = useState(null);
  const [activeCall, setActiveCall] = useState(null);

  useEffect(() => {
    if (!socket) return;
    const onIncoming = (data) => {
      if (!data?.roomId) return;
      setIncoming(data);
      toast(`Incoming video meet from ${data.caller?.name || 'a renter'}`, { icon: '📹' });
    };
    socket.on('incoming_video_call', onIncoming);
    return () => socket.off('incoming_video_call', onIncoming);
  }, [socket]);

  // REST polling fallback when WebSockets are unavailable (e.g., serverless hosting)
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    const checkPending = async () => {
      if (document.visibilityState !== 'visible' || activeCall) return;
      try {
        const res = await api.get('/chat/call-invites/pending');
        const inv = res.data?.data?.invite;
        if (!cancelled && inv && (!incoming || incoming.inviteId !== inv._id)) {
          setIncoming({
            inviteId: inv._id,
            roomId: inv.roomId,
            listingTitle: inv.listingTitle,
            caller: { _id: inv.caller, name: inv.callerName, avatar: inv.callerAvatar },
          });
        }
      } catch {
        // Ignore polling errors
      }
    };

    const interval = setInterval(checkPending, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isAuthenticated, activeCall, incoming]);

  const handleAccept = async () => {
    if (!incoming) return;
    const callData = { ...incoming };
    setIncoming(null);
    setActiveCall(callData);
    if (callData.inviteId) {
      api.patch(`/chat/call-invites/${callData.inviteId}`, { status: 'ACCEPTED' }).catch(() => {});
    }
  };

  const handleDecline = async () => {
    if (!incoming) return;
    const callData = { ...incoming };
    setIncoming(null);
    if (callData.inviteId) {
      api.patch(`/chat/call-invites/${callData.inviteId}`, { status: 'DECLINED' }).catch(() => {});
    }
    if (socket && callData.caller?._id) {
      socket.emit('call_declined', {
        targetUserId: callData.caller._id,
        roomId: callData.roomId,
      });
    }
  };

  return (
    <>
      {incoming && !activeCall && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-96 z-[120] rounded-[22px] bg-[#111311] text-white p-4 shadow-2xl border border-[#DBFA52]/40 flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#DBFA52] text-[#111311] animate-pulse">
            <PhoneIncoming size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#DBFA52]">
              Video Meet Request
            </p>
            <p className="text-[13px] font-bold truncate">
              {incoming.caller?.name || 'Renter'} · {incoming.listingTitle || 'Item Check'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleAccept}
              className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-3 py-2 text-[11px] font-extrabold text-[#111311] cursor-pointer active:scale-95"
            >
              <Video size={13} /> Join
            </button>
            <button
              type="button"
              onClick={handleDecline}
              aria-label="Decline video call"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-500/90 text-white cursor-pointer"
            >
              <PhoneOff size={13} />
            </button>
          </div>
        </div>
      )}

      {activeCall && (
        <VideoCallModal
          isOpen={Boolean(activeCall)}
          onClose={() => setActiveCall(null)}
          roomId={activeCall.roomId}
          listingTitle={activeCall.listingTitle}
          targetUserId={activeCall.caller?._id}
        />
      )}
    </>
  );
}

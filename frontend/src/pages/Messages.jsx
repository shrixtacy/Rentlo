import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Send, ArrowRight, ArrowLeft, Video, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useLiveSync } from '../hooks/useLiveSync';
import { getCached, setCached } from '../lib/swrCache';
import VideoCallModal from '../components/chat/VideoCallModal';
import AskRentloAIModal from '../components/ai/AskRentloAIModal';

export default function Messages() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const paramConvId = searchParams.get('conv');
  const cachedConvs = getCached('conversations');
  const [conversations, setConversations] = useState(cachedConvs || []);
  const [activeId, setActiveId] = useState(paramConvId || cachedConvs?.[0]?._id || null);
  const [messages, setMessages] = useState(
    (paramConvId || cachedConvs?.[0]?._id) ? getCached(`msgs:${paramConvId || cachedConvs?.[0]?._id}`) || [] : []
  );
  const [mobileView, setMobileView] = useState(paramConvId ? 'thread' : 'list');
  const [draft, setDraft] = useState('');
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const lastTypingPingRef = useRef(0);
  const typingStopTimerRef = useRef(null);

  const fetchConversations = () => {
    api
      .get('/chat/conversations')
      .then((res) => {
        const list = res.data?.data?.conversations || [];
        setCached('conversations', list);
        setConversations(list);
        if (!activeId && list.length > 0) setActiveId(list[0]._id);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useLiveSync(fetchConversations, { intervalMs: 12000 });

  useEffect(() => {
    if (!activeId) return;
    socket?.emit('join_conversation', activeId);

    let inFlight = false;
    const fetchMsgs = () => {
      if (document.visibilityState !== 'visible' || inFlight) return;
      inFlight = true;
      api
        .get(`/chat/conversations/${activeId}/messages`)
        .then((res) => {
          const nextMsgs = res.data?.data?.messages || [];
          setCached(`msgs:${activeId}`, nextMsgs);
          setMessages(nextMsgs);
          const typingIds = res.data?.data?.typingUserIds || [];
          setOtherUserTyping(typingIds.length > 0);
        })
        .catch(() => {})
        .finally(() => {
          inFlight = false;
        });
    };

    fetchMsgs();
    const timer = setInterval(fetchMsgs, 2500);
    const onFocus = () => fetchMsgs();
    window.addEventListener('focus', onFocus);

    const onSocketTyping = (payload) => {
      if (!payload || payload.conversationId === activeId) {
        if (payload?.userId !== user?._id) setOtherUserTyping(true);
      }
    };
    const onSocketStopTyping = (payload) => {
      if (!payload || payload.conversationId === activeId) {
        if (payload?.userId !== user?._id) setOtherUserTyping(false);
      }
    };
    socket?.on('user_typing', onSocketTyping);
    socket?.on('user_stop_typing', onSocketStopTyping);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      socket?.off('user_typing', onSocketTyping);
      socket?.off('user_stop_typing', onSocketStopTyping);
    };
  }, [activeId, socket, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, otherUserTyping]);

  const sendTypingStatus = (isTyping) => {
    if (!activeId) return;
    if (isTyping) {
      socket?.emit('typing', { conversationId: activeId, userId: user?._id });
    } else {
      socket?.emit('stop_typing', { conversationId: activeId, userId: user?._id });
    }
    api.post(`/chat/conversations/${activeId}/typing`, { isTyping }).catch(() => {});
  };

  const handleDraftChange = (e) => {
    const val = e.target.value;
    setDraft(val);
    if (!activeId) return;
    if (!val.trim()) {
      sendTypingStatus(false);
      return;
    }
    const now = Date.now();
    if (now - lastTypingPingRef.current > 2500) {
      lastTypingPingRef.current = now;
      sendTypingStatus(true);
    }
    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = setTimeout(() => {
      sendTypingStatus(false);
    }, 2600);
  };

  useEffect(() => {
    if (!socket) return;
    const onMsg = (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    };
    socket.on('message_received', onMsg);
    return () => socket.off('message_received', onMsg);
  }, [socket]);

  const activeConv = conversations.find((c) => c._id === activeId) || null;
  const otherUser =
    activeConv?.participants?.find((p) => p._id !== user?._id) || activeConv?.participants?.[0];

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!activeConv || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    try {
      const res = await api.post(`/chat/conversations/${activeConv._id}/messages`, {
        content: text,
        receiverId: otherUser?._id,
        listingId: activeConv.listing?._id,
      });
      const newMsg = res.data?.data?.message;
      if (newMsg) {
        setMessages((prev) => [...prev, newMsg]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  const handleSummaryReady = async (summaryObj) => {
    if (!activeConv || !summaryObj) return;
    const formatted = `🤖 Gemini Meeting Summary:\n${summaryObj.summary}\n• Pickup: ${summaryObj.pickupDetails}`;
    try {
      const res = await api.post(`/chat/conversations/${activeConv._id}/messages`, {
        content: formatted,
        receiverId: otherUser?._id,
        listingId: activeConv.listing?._id,
      });
      if (res.data?.data?.message) {
        setMessages((prev) => [...prev, res.data.data.message]);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className={`flex items-center justify-between gap-2 ${mobileView === 'thread' ? 'hidden lg:flex' : 'flex'}`}>
        <div>
          <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-tight text-[#111311]">
            Messages &amp; Video Meet
          </h1>
          <p className="text-[13px] text-[#6B6E68]">
            Chat with owners, hop on a video call with AI transcription, or ask Rentlo AI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3.5 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer shrink-0"
        >
          <Sparkles size={13} /> Ask AI
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr] lg:h-[600px]">
        {/* Conversation List */}
        <div
          className={`rounded-[24px] bg-white border border-[#111311]/8 p-3 shadow-card flex flex-col gap-1.5 overflow-y-auto ${
            mobileView === 'list' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-[#6B6E68]">
              No chats yet. Open any listing and tap <strong>Chat</strong> or <strong>Video Meet</strong>!
            </div>
          ) : (
            conversations.map((conv) => {
              const peer = conv.participants?.find((p) => p._id !== user?._id) || conv.participants?.[0];
              const isSelected = conv._id === activeConv?._id;
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => {
                    setActiveId(conv._id);
                    setMobileView('thread');
                  }}
                  className={`w-full text-left rounded-[18px] p-3 transition-colors cursor-pointer flex items-center gap-3 ${
                    isSelected ? 'bg-[#111311] text-white' : 'hover:bg-[#F4F4EE] text-[#111311]'
                  }`}
                >
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold ${
                      isSelected ? 'bg-[#DBFA52] text-[#111311]' : 'bg-[#F4F4EE] text-[#111311]'
                    }`}
                  >
                    {peer?.name?.slice(0, 2).toUpperCase() || 'U'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold truncate">{peer?.name || 'Rentlo User'}</div>
                    <div className={`text-[11px] truncate ${isSelected ? 'text-white/75' : 'text-[#6B6E68]'}`}>
                      {conv.listing?.title || 'Rental conversation'}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Thread */}
        {activeConv ? (
          <div
            className={`rounded-[24px] bg-white border border-[#111311]/8 shadow-card flex flex-col overflow-hidden h-[calc(100dvh-195px)] min-h-[420px] lg:h-full ${
              mobileView === 'thread' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="border-b border-[#111311]/8 p-3.5 flex items-center justify-between gap-2 bg-[#F4F4EE]/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white border border-[#111311]/10 cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#111311] truncate">
                    {otherUser?.name || 'Chat'}
                  </div>
                  <div className="text-[11px] text-[#6B6E68] truncate">
                    {otherUserTyping ? (
                      <span className="font-semibold text-emerald-600 animate-pulse">typing...</span>
                    ) : (
                      activeConv.listing?.title || 'Rentlo Item'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#111311] px-3 py-1.5 text-[11px] font-bold text-[#DBFA52] cursor-pointer"
                >
                  <Video size={13} /> Video Meet
                </button>
                {activeConv.listing?._id && (
                  <button
                    type="button"
                    onClick={() => navigate(`/listings/${activeConv.listing._id}`)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-3 py-1.5 text-[11px] font-bold text-[#111311] cursor-pointer"
                  >
                    Book <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 flex flex-col gap-3 overflow-y-auto">
              {messages.map((msg) => {
                const senderId = msg.sender?._id || msg.sender;
                const isMe = senderId === user?._id;
                return (
                  <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-[18px] px-3.5 py-2.5 text-[13px] whitespace-pre-line ${
                        isMe
                          ? 'bg-[#111311] text-white rounded-br-sm'
                          : 'bg-[#F4F4EE] text-[#111311] rounded-bl-sm'
                      }`}
                    >
                      {msg.content || msg.text}
                    </div>
                  </div>
                );
              })}
              {otherUserTyping && (
                <div className="flex justify-start">
                  <div className="rounded-[18px] rounded-bl-sm bg-[#F4F4EE] px-4 py-2.5 text-[12px] text-[#6B6E68] inline-flex items-center gap-1.5">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#6B6E68] animate-bounce [animation-delay:0ms]" />
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#6B6E68] animate-bounce [animation-delay:150ms]" />
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#6B6E68] animate-bounce [animation-delay:300ms]" />
                    <span className="ml-1 text-[11px] font-medium">typing...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="border-t border-[#111311]/8 p-3 flex items-center gap-2 bg-white">
              <input
                type="text"
                value={draft}
                onChange={handleDraftChange}
                placeholder="Type a message..."
                className="flex-1 min-w-0 rounded-full bg-[#F4F4EE] px-4 py-2.5 text-[13px] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBFA52] text-[#111311] cursor-pointer"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        ) : (
          <div className="hidden lg:flex rounded-[24px] bg-white border border-[#111311]/8 items-center justify-center text-[#6B6E68] text-[14px]">
            Select a conversation to start chatting or video calling.
          </div>
        )}
      </div>

      <VideoCallModal
        isOpen={videoOpen}
        onClose={() => setVideoOpen(false)}
        roomId={activeConv?._id || 'rentlo-room'}
        listingTitle={activeConv?.listing?.title || 'Rentlo Video Call'}
        targetUserId={activeConv?.participants?.find((p) => p._id !== user?._id)?._id}
        onSummaryReady={handleSummaryReady}
      />

      <AskRentloAIModal isOpen={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}

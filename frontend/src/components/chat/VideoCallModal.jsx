import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Sparkles,
  FileText,
  Send,
  X,
} from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

export default function VideoCallModal({
  isOpen,
  onClose,
  roomId,
  listingTitle,
  targetUserId,
  onSummaryReady,
}) {
  const { socket } = useSocket();
  const { user } = useAuth();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const recognitionRef = useRef(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [peerConnected, setPeerConnected] = useState(false);
  const [transcriptLines, setTranscriptLines] = useState([]);
  const [manualLine, setManualLine] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryData, setSummaryData] = useState(null);

  useEffect(() => {
    if (!isOpen || !roomId) return;
    let active = true;
    let pollTimer = null;

    // Notify host/peer about incoming video meet request
    if (targetUserId && targetUserId !== user?._id) {
      api
        .post('/chat/call-invite', { targetUserId, roomId, listingTitle })
        .catch(() => {});
      socket?.emit('call_invite', {
        targetUserId,
        roomId,
        listingTitle,
        caller: { _id: user?._id, name: user?.name, avatar: user?.avatar },
      });
    }

    const initMediaAndPeer = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const pc = new RTCPeerConnection({
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
          ],
        });
        pcRef.current = pc;

        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setPeerConnected(true);
          }
        };

        let restRole = 'caller';
        let appliedOffer = false;
        let appliedAnswer = false;
        const appliedCandidates = new Set();

        pc.onicecandidate = (event) => {
          if (!event.candidate) return;
          if (socket) {
            socket.emit('webrtc_ice_candidate', { roomId, candidate: event.candidate });
          }
          api
            .post(`/chat/call-signal/${roomId}`, {
              candidate: event.candidate.toJSON ? event.candidate.toJSON() : event.candidate,
              role: restRole,
            })
            .catch(() => {});
        };

        // REST WebRTC Signaling (works on Vercel serverless + local)
        const syncRestSignal = async () => {
          if (!active) return;
          try {
            const res = await api.get(`/chat/call-signal/${roomId}`);
            const room = res.data?.data?.room;
            if (!room || !active) return;

            if (restRole === 'callee' && room.offer && !appliedOffer) {
              appliedOffer = true;
              await pc.setRemoteDescription(new RTCSessionDescription(room.offer));
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              await api.post(`/chat/call-signal/${roomId}`, { answer });
            }

            if (restRole === 'caller' && room.answer && !appliedAnswer) {
              appliedAnswer = true;
              await pc.setRemoteDescription(new RTCSessionDescription(room.answer));
            }

            const remoteCandidates =
              restRole === 'caller' ? room.calleeCandidates || [] : room.callerCandidates || [];
            for (const cand of remoteCandidates) {
              const key = JSON.stringify(cand);
              if (!appliedCandidates.has(key)) {
                appliedCandidates.add(key);
                await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
              }
            }
          } catch {
            // Ignore transient poll errors
          }
        };

        api
          .post(`/chat/call-signal/${roomId}`, { action: 'join' })
          .then(async (res) => {
            if (!active) return;
            restRole = res.data?.data?.role || 'caller';
            if (restRole === 'caller') {
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              await api.post(`/chat/call-signal/${roomId}`, { offer });
            } else {
              await syncRestSignal();
            }
            pollTimer = setInterval(syncRestSignal, 1500);
          })
          .catch(() => {});

        if (socket) {
          socket.emit('join_call', { roomId, user: { name: user?.name } });

          socket.on('peer_joined', async () => {
            if (pc.signalingState === 'stable' && !appliedOffer) {
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              socket.emit('webrtc_offer', { roomId, offer });
            }
          });

          socket.on('webrtc_offer', async ({ offer }) => {
            if (appliedOffer) return;
            appliedOffer = true;
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit('webrtc_answer', { roomId, answer });
          });

          socket.on('webrtc_answer', async ({ answer }) => {
            if (appliedAnswer) return;
            appliedAnswer = true;
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          });

          socket.on('webrtc_ice_candidate', async ({ candidate }) => {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch {
              // ignore late ICE
            }
          });

          socket.on('call_transcript_chunk', (chunk) => {
            setTranscriptLines((prev) => [...prev, chunk]);
          });
        }
      } catch {
        toast.error('Camera/mic permission denied. You can still transcribe or use chat.');
      }

      // Start Web Speech API live audio transcription
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = false;
          rec.lang = 'en-IN';
          rec.onresult = (event) => {
            const last = event.results[event.results.length - 1];
            const text = last?.[0]?.transcript?.trim();
            if (text) {
              const chunk = {
                speaker: user?.name || 'Speaker',
                text,
                timestamp: new Date().toLocaleTimeString(),
              };
              setTranscriptLines((prev) => [...prev, chunk]);
              socket?.emit('call_transcript_chunk', { roomId, ...chunk });
            }
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore speech rec errors
        }
      }
    };

    initMediaAndPeer();

    return () => {
      active = false;
      if (pollTimer) clearInterval(pollTimer);
      recognitionRef.current?.stop();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
      api.post(`/chat/call-signal/${roomId}`, { action: 'end' }).catch(() => {});
      if (socket) {
        socket.emit('end_call', { roomId });
        socket.off('peer_joined');
        socket.off('webrtc_offer');
        socket.off('webrtc_answer');
        socket.off('webrtc_ice_candidate');
        socket.off('call_transcript_chunk');
      }
    };
  }, [isOpen, roomId, socket, user?.name]);

  if (!isOpen) return null;

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    }
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamOn(track.enabled);
    }
  };

  const addManualTranscript = (e) => {
    e.preventDefault();
    if (!manualLine.trim()) return;
    const chunk = {
      speaker: user?.name || 'You',
      text: manualLine.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };
    setTranscriptLines((prev) => [...prev, chunk]);
    socket?.emit('call_transcript_chunk', { roomId, ...chunk });
    setManualLine('');
  };

  const handleSummarize = async () => {
    setSummarizing(true);
    try {
      const transcriptText = transcriptLines
        .map((l) => `${l.speaker}: ${l.text}`)
        .join('\n');
      const res = await api.post('/ai/summarize-meeting', {
        transcript: transcriptText,
        listingTitle,
      });
      const sum = res.data?.data?.summary;
      setSummaryData(sum);
      toast.success('Gemini AI generated your call summary!');
      if (onSummaryReady && sum) {
        onSummaryReady(sum);
      } else if (sum && targetUserId) {
        // Save AI meeting summary directly into the chat conversation
        try {
          const listingId = roomId.startsWith('listing_') ? roomId.replace('listing_', '') : undefined;
          const convRes = await api.post('/chat/conversations', {
            otherUserId: targetUserId,
            listingId,
          });
          const convId = convRes.data?.data?.conversation?._id;
          if (convId) {
            await api.post(`/chat/${convId}/messages`, {
              content: `✨ AI Video Meet Summary (${listingTitle}):\n${sum.summary}\n• Terms: ${(sum.agreedTerms || []).join('; ')}\n• Pickup: ${sum.pickupDetails || 'TBD'}`,
              messageType: 'AI_SUMMARY',
            });
            toast.success('Meeting summary saved to Chats!');
          }
        } catch {
          // Ignore if chat save fails
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to summarize call');
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111311]/85 backdrop-blur-md p-2 sm:p-4">
      <div className="w-full max-w-4xl rounded-[28px] bg-[#111311] text-white border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111311]">
              ● Rentlo Video Meet
            </span>
            <h3 className="text-[14px] font-bold mt-1 truncate">{listingTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body: Video + Live Transcription */}
        <div className="grid lg:grid-cols-[1.3fr_0.9fr] flex-1 overflow-y-auto">
          {/* Video Feeds */}
          <div className="p-4 flex flex-col gap-3">
            <div className="relative rounded-[20px] bg-black/60 h-56 sm:h-72 overflow-hidden flex items-center justify-center border border-white/10">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`w-full h-full object-cover ${peerConnected ? 'block' : 'hidden'}`}
              />
              {!peerConnected && (
                <div className="text-center px-4 max-w-[240px]">
                  <div className="text-[13px] font-bold text-white/85">
                    Waiting for other participant...
                  </div>
                  <div className="text-[11px] text-white/55 mt-1 truncate">
                    Live audio transcription active
                  </div>
                </div>
              )}
              {/* Local PiP */}
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="absolute bottom-3 right-3 h-24 w-32 rounded-[14px] object-cover border-2 border-[#DBFA52] bg-black"
              />
            </div>

            {/* Call Controls */}
            <div className="flex items-center justify-center gap-3 py-1">
              <button
                type="button"
                onClick={toggleMic}
                className={`h-12 w-12 rounded-full flex items-center justify-center cursor-pointer ${
                  micOn ? 'bg-white/15 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {micOn ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
              <button
                type="button"
                onClick={toggleCam}
                className={`h-12 w-12 rounded-full flex items-center justify-center cursor-pointer ${
                  camOn ? 'bg-white/15 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {camOn ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={summarizing}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-4 h-12 text-[12px] font-extrabold text-[#111311] cursor-pointer"
              >
                <Sparkles size={15} />
                {summarizing ? 'Summarizing...' : 'AI Summary'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-12 w-12 rounded-full bg-red-600 text-white flex items-center justify-center cursor-pointer"
              >
                <PhoneOff size={18} />
              </button>
            </div>
          </div>

          {/* Live Transcription & Gemini Summary */}
          <div className="border-t lg:border-t-0 lg:border-l border-white/10 p-4 flex flex-col gap-3 bg-[#171A17]">
            <div className="flex items-center gap-2 text-[12px] font-bold text-[#DBFA52]">
              <FileText size={14} /> Live Audio Transcription
            </div>

            <div className="flex-1 min-h-[140px] max-h-48 overflow-y-auto flex flex-col gap-2 text-[12px]">
              {transcriptLines.length === 0 ? (
                <div className="text-white/50">
                  Speak into your mic or add spoken notes below—Gemini AI will summarize the entire meeting.
                </div>
              ) : (
                transcriptLines.map((l, i) => (
                  <div key={i} className="rounded-[12px] bg-white/8 p-2.5">
                    <span className="font-bold text-[#DBFA52]">{l.speaker}: </span>
                    <span className="text-white/90">{l.text}</span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={addManualTranscript} className="flex gap-2">
              <input
                type="text"
                value={manualLine}
                onChange={(e) => setManualLine(e.target.value)}
                placeholder="Add spoken note to transcript..."
                className="flex-1 rounded-full bg-white/10 px-3.5 py-2 text-[12px] text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 w-9 rounded-full bg-[#DBFA52] text-[#111311] flex items-center justify-center cursor-pointer"
              >
                <Send size={14} />
              </button>
            </form>

            {summaryData && (
              <div className="rounded-[16px] bg-[#DBFA52] p-3.5 text-[#111311] text-[12px]">
                <div className="font-extrabold flex items-center gap-1">
                  <Sparkles size={13} /> Gemini Meeting Summary
                </div>
                <p className="mt-1 leading-relaxed">{summaryData.summary}</p>
                {summaryData.agreedTerms?.length > 0 && (
                  <ul className="mt-1.5 list-disc pl-4 font-semibold">
                    {summaryData.agreedTerms.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

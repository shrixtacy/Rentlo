import { Server } from 'socket.io';

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: [
        'https://rentlo-app.vercel.app',
        'https://rentlo-landing.vercel.app',
        'http://localhost:5173',
        'http://localhost:3000',
        ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
        ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
      ],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('register_user', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });

    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('call_invite', ({ targetUserId, roomId, listingTitle, caller }) => {
      if (!targetUserId || !roomId) return;
      io.to(`user:${targetUserId}`).emit('incoming_video_call', {
        roomId,
        listingTitle: listingTitle || 'Rentlo Video Meet',
        caller,
        createdAt: Date.now(),
      });
    });

    socket.on('call_declined', ({ targetUserId, roomId, declinerName }) => {
      if (!targetUserId) return;
      io.to(`user:${targetUserId}`).emit('video_call_declined', { roomId, declinerName });
    });

    socket.on('send_message', (data) => {
      io.to(data.conversationId).emit('message_received', data);
    });

    socket.on('typing', (data) => {
      socket.to(data.conversationId).emit('typing', data);
    });

    socket.on('stop_typing', (data) => {
      socket.to(data.conversationId).emit('stop_typing', data);
    });

    // WebRTC Video Conference & Live Transcription Signaling
    socket.on('join_call', ({ roomId, user }) => {
      socket.join(`call:${roomId}`);
      socket.to(`call:${roomId}`).emit('peer_joined', { socketId: socket.id, user });
    });

    socket.on('webrtc_offer', ({ roomId, offer }) => {
      socket.to(`call:${roomId}`).emit('webrtc_offer', { offer, from: socket.id });
    });

    socket.on('webrtc_answer', ({ roomId, answer }) => {
      socket.to(`call:${roomId}`).emit('webrtc_answer', { answer, from: socket.id });
    });

    socket.on('webrtc_ice_candidate', ({ roomId, candidate }) => {
      socket.to(`call:${roomId}`).emit('webrtc_ice_candidate', { candidate, from: socket.id });
    });

    socket.on('call_transcript_chunk', ({ roomId, speaker, text, timestamp }) => {
      io.to(`call:${roomId}`).emit('call_transcript_chunk', { speaker, text, timestamp });
    });

    socket.on('end_call', ({ roomId }) => {
      socket.to(`call:${roomId}`).emit('call_ended');
      socket.leave(`call:${roomId}`);
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

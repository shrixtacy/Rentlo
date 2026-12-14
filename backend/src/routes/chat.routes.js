import { Router } from 'express';
import {
  getConversationsController,
  getOrCreateConversationController,
  getMessagesController,
  sendMessageController,
  markRead,
  setTypingController,
} from '../controllers/chat.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import CallInvite from '../models/callInvite.model.js';
import CallRoom from '../models/callRoom.model.js';
import User from '../models/user.model.js';
import { createNotification } from '../services/notification.service.js';

const router = Router();

router.get('/', verifyToken, getConversationsController);
router.post('/', verifyToken, getOrCreateConversationController);
router.get('/conversations', verifyToken, getConversationsController);
router.post('/conversations', verifyToken, getOrCreateConversationController);

// Video Meet Request / Notification endpoints (works both via Socket.IO + REST polling)
router.post('/call-invite', verifyToken, async (req, res, next) => {
  try {
    const { targetUserId, roomId, listingTitle } = req.body;
    if (!targetUserId || !roomId) {
      return res.status(400).json({ success: false, message: 'targetUserId and roomId required' });
    }
    const caller = await User.findById(req.user.id).select('name avatar');
    const invite = await CallInvite.create({
      caller: req.user.id,
      callerName: caller?.name || 'Rentlo User',
      callerAvatar: caller?.avatar || '',
      recipient: targetUserId,
      roomId,
      listingTitle: listingTitle || 'Rentlo Video Meet',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${targetUserId}`).emit('incoming_video_call', {
        inviteId: invite._id,
        roomId,
        listingTitle: invite.listingTitle,
        caller: { _id: req.user.id, name: invite.callerName, avatar: invite.callerAvatar },
        createdAt: invite.createdAt,
      });
    }

    await createNotification({
      io,
      recipientId: targetUserId,
      type: 'VIDEO_REQUEST',
      title: 'Incoming Video Meet Request',
      message: `${invite.callerName} wants to video inspect ${invite.listingTitle}.`,
      link: '/messages',
      metadata: {
        inviteId: invite._id,
        roomId,
        listingTitle: invite.listingTitle,
        callerId: req.user.id,
        callerName: invite.callerName,
      },
    });

    return res.status(201).json({ success: true, data: { invite } });
  } catch (err) {
    next(err);
  }
});

router.get('/call-invites/pending', verifyToken, async (req, res, next) => {
  try {
    const cutoff = new Date(Date.now() - 90 * 1000);
    const invite = await CallInvite.findOne({
      recipient: req.user.id,
      status: 'PENDING',
      createdAt: { $gt: cutoff },
    }).sort({ createdAt: -1 });
    return res.json({ success: true, data: { invite } });
  } catch (err) {
    next(err);
  }
});

// REST WebRTC Signaling (ensures peer-to-peer Video & Audio work even on serverless)
router.post('/call-signal/:roomId', verifyToken, async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { action, offer, answer, candidate, role, transcript } = req.body;
    let room = await CallRoom.findOne({ roomId });

    if (action === 'join') {
      if (!room || room.ended) {
        room = await CallRoom.findOneAndUpdate(
          { roomId },
          {
            roomId,
            initiatorId: req.user.id,
            offer: null,
            answer: null,
            callerCandidates: [],
            calleeCandidates: [],
            transcripts: [],
            ended: false,
            updatedAt: new Date(),
          },
          { upsert: true, new: true }
        );
      }
      const assignedRole = room.initiatorId === req.user.id ? 'caller' : 'callee';
      return res.json({ success: true, data: { role: assignedRole, room } });
    }

    if (!room) {
      room = await CallRoom.create({ roomId, initiatorId: req.user.id });
    }

    if (offer) {
      room.offer = offer;
      room.ended = false;
    }
    if (answer) {
      room.answer = answer;
    }
    if (candidate) {
      if (role === 'callee') room.calleeCandidates.push(candidate);
      else room.callerCandidates.push(candidate);
    }
    if (transcript) {
      room.transcripts.push(transcript);
    }
    if (action === 'end') {
      room.ended = true;
    }
    room.updatedAt = new Date();
    await room.save();

    return res.json({ success: true, data: { room } });
  } catch (err) {
    next(err);
  }
});

router.get('/call-signal/:roomId', verifyToken, async (req, res, next) => {
  try {
    const room = await CallRoom.findOne({ roomId: req.params.roomId });
    return res.json({ success: true, data: { room } });
  } catch (err) {
    next(err);
  }
});

router.patch('/call-invites/:id', verifyToken, async (req, res, next) => {
  try {
    const { status } = req.body;
    const invite = await CallInvite.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { status },
      { new: true }
    );
    if (invite && status === 'DECLINED') {
      const io = req.app.get('io');
      io?.to(`user:${invite.caller}`).emit('video_call_declined', {
        roomId: invite.roomId,
        declinerName: req.user.name || 'Host',
      });
    }
    return res.json({ success: true, data: { invite } });
  } catch (err) {
    next(err);
  }
});

// REST WebRTC Signaling (ensures peer-to-peer Video & Audio work even on serverless)
router.post('/call-signal/:roomId', verifyToken, async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { action, offer, answer, candidate, role, transcript } = req.body;
    let room = await CallRoom.findOne({ roomId });

    if (action === 'join') {
      if (!room || room.ended) {
        room = await CallRoom.findOneAndUpdate(
          { roomId },
          {
            roomId,
            initiatorId: req.user.id,
            offer: null,
            answer: null,
            callerCandidates: [],
            calleeCandidates: [],
            transcripts: [],
            ended: false,
            updatedAt: new Date(),
          },
          { upsert: true, new: true }
        );
      }
      const assignedRole = room.initiatorId === req.user.id ? 'caller' : 'callee';
      return res.json({ success: true, data: { role: assignedRole, room } });
    }

    if (!room) {
      room = await CallRoom.create({ roomId, initiatorId: req.user.id });
    }

    if (offer) {
      room.offer = offer;
      room.ended = false;
    }
    if (answer) {
      room.answer = answer;
    }
    if (candidate) {
      if (role === 'callee') room.calleeCandidates.push(candidate);
      else room.callerCandidates.push(candidate);
    }
    if (transcript) {
      room.transcripts.push(transcript);
    }
    if (action === 'end') {
      room.ended = true;
    }
    room.updatedAt = new Date();
    await room.save();

    return res.json({ success: true, data: { room } });
  } catch (err) {
    next(err);
  }
});

router.get('/call-signal/:roomId', verifyToken, async (req, res, next) => {
  try {
    const room = await CallRoom.findOne({ roomId: req.params.roomId });
    return res.json({ success: true, data: { room } });
  } catch (err) {
    next(err);
  }
});

router.get('/conversations/:conversationId/messages', verifyToken, getMessagesController);
router.post('/conversations/:conversationId/messages', verifyToken, sendMessageController);
router.post('/conversations/:conversationId/typing', verifyToken, setTypingController);
router.patch('/conversations/:conversationId/read', verifyToken, markRead);
router.get('/:conversationId/messages', verifyToken, getMessagesController);
router.post('/:conversationId/messages', verifyToken, sendMessageController);
router.post('/:conversationId/typing', verifyToken, setTypingController);
router.patch('/:conversationId/read', verifyToken, markRead);

export default router;

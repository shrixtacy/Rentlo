import { Router } from 'express';
import {
  getConversationsController,
  getOrCreateConversationController,
  getMessagesController,
  sendMessageController,
  markRead,
} from '../controllers/chat.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import CallInvite from '../models/callInvite.model.js';
import User from '../models/user.model.js';

const router = Router();

router.get('/', verifyToken, getConversationsController);
router.post('/', verifyToken, getOrCreateConversationController);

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

router.get('/:conversationId/messages', verifyToken, getMessagesController);
router.post('/:conversationId/messages', verifyToken, sendMessageController);
router.patch('/:conversationId/read', verifyToken, markRead);

export default router;

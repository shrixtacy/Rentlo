import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
} from '../services/chat.service.js';
import Message from '../models/message.model.js';
import Conversation from '../models/conversation.model.js';
import User from '../models/user.model.js';
import { createNotification } from '../services/notification.service.js';

export const getConversationsController = asyncHandler(async (req, res) => {
  const conversations = await getConversations(req.user.id);
  return successResponse(res, 200, 'Conversations fetched', { conversations });
});

export const getOrCreateConversationController = asyncHandler(async (req, res) => {
  const { otherUserId, listingId } = req.body;
  const conversation = await getOrCreateConversation(req.user.id, otherUserId, listingId);
  if (otherUserId && otherUserId !== req.user.id) {
    const sender = await User.findById(req.user.id).select('name');
    createNotification({
      io: req.app.get('io'),
      recipientId: otherUserId,
      type: 'CHAT_REQUEST',
      title: 'New chat request',
      message: `${sender?.name || 'A renter'} started a chat about your item.`,
      link: `/messages?conv=${conversation._id}`,
      metadata: { conversationId: conversation._id, listingId },
    });
  }
  return successResponse(res, 200, 'Conversation fetched', { conversation });
});

export const getMessagesController = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const [result, conv] = await Promise.all([
    getMessages(req.params.conversationId, req.user.id, page, limit),
    Conversation.findById(req.params.conversationId).select('typingBy').lean(),
  ]);
  const now = Date.now();
  const typingMap = conv?.typingBy || {};
  const typingUserIds = Object.entries(typingMap)
    .filter(([uid, ts]) => uid !== req.user.id && now - Number(ts || 0) < 4500)
    .map(([uid]) => uid);
  return successResponse(res, 200, 'Messages fetched', { ...result, typingUserIds });
});

export const setTypingController = asyncHandler(async (req, res) => {
  const { isTyping } = req.body || {};
  await Conversation.findByIdAndUpdate(req.params.conversationId, {
    $set: { [`typingBy.${req.user.id}`]: isTyping ? Date.now() : 0 },
  });
  return successResponse(res, 200, 'Typing status updated', { isTyping: Boolean(isTyping) });
});

export const sendMessageController = asyncHandler(async (req, res) => {
  const { content, messageType, imageUrl, receiverId } = req.body;
  const message = await sendMessage({
    conversationId: req.params.conversationId,
    senderId: req.user.id,
    receiverId,
    listingId: req.body.listingId,
    content,
    messageType,
    imageUrl,
  });

  await Conversation.findByIdAndUpdate(req.params.conversationId, {
    $set: { [`typingBy.${req.user.id}`]: 0 },
  }).catch(() => {});

  const io = req.app.get('io');
  if (io) {
    io.to(req.params.conversationId).emit('message_received', message);
  }

  return successResponse(res, 201, 'Message sent', { message });
});

export const markRead = asyncHandler(async (req, res) => {
  const result = await Message.updateMany(
    { conversation: req.params.conversationId, receiver: req.user.id, isRead: false },
    { isRead: true }
  );
  return successResponse(res, 200, 'Messages marked as read', { updated: result.modifiedCount });
});

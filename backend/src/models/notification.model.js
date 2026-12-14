import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: [
      'NEARBY_ITEM',
      'CHAT_REQUEST',
      'VIDEO_REQUEST',
      'BOOKING_PAID',
      'EXTENSION_REQUEST',
      'EXTENSION_APPROVED',
      'EXTENSION_DECLINED',
      'RETURN_CONFIRMED',
      'GENERAL',
    ],
    default: 'GENERAL',
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: { type: String, default: '/' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  isRead: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 },
});

export default mongoose.model('Notification', notificationSchema);

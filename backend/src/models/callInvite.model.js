import mongoose from 'mongoose';

const callInviteSchema = new mongoose.Schema({
  caller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  callerName: { type: String, required: true },
  callerAvatar: { type: String, default: '' },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  roomId: { type: String, required: true },
  listingTitle: { type: String, default: 'Rentlo Video Meet' },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'DECLINED'], default: 'PENDING' },
  createdAt: { type: Date, default: Date.now, expires: 180 },
});

export default mongoose.model('CallInvite', callInviteSchema);

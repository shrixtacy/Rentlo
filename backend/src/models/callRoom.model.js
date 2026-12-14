import mongoose from 'mongoose';

const callRoomSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true, index: true },
  initiatorId: { type: String, default: '' },
  offer: { type: mongoose.Schema.Types.Mixed, default: null },
  answer: { type: mongoose.Schema.Types.Mixed, default: null },
  callerCandidates: { type: [mongoose.Schema.Types.Mixed], default: [] },
  calleeCandidates: { type: [mongoose.Schema.Types.Mixed], default: [] },
  transcripts: { type: [mongoose.Schema.Types.Mixed], default: [] },
  ended: { type: Boolean, default: false },
  updatedAt: { type: Date, default: Date.now, expires: 600 },
});

export default mongoose.model('CallRoom', callRoomSchema);

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  userCode: { type: String, unique: true, sparse: true },
  nextItemSeq: { type: Number, default: 0 },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, default: '' },
  passwordHash: { type: String, default: '' },
  googleId: { type: String, sparse: true },
  authProvider: { type: String, enum: ['manual', 'google'], default: 'manual' },
  role: { type: String, enum: ['renter', 'owner', 'both', 'admin'], default: 'both' },
  bio: { type: String, default: '' },
  kycStatus: { type: String, enum: ['UNVERIFIED', 'PENDING', 'VERIFIED'], default: 'UNVERIFIED' },
  kycDocUrl: { type: String },
  kycDocType: { type: String },
  kycDocNumber: { type: String },
  avatar: { type: String },
  address: {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' },
    full: { type: String, default: '' },
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [77.6412, 12.9718] },
  },
  rentalPoints: { type: Number, default: 10 },
  loginStreak: {
    count: { type: Number, default: 1 },
    lastActiveDate: { type: String, default: '' },
  },
  itemsLentCount: { type: Number, default: 0 },
  itemsRentedCount: { type: Number, default: 0 },
  walletBalance: { type: Number, default: 0 },
  totalEarned: { type: Number, default: 0 },
  payoutMethods: {
    upiId: { type: String, default: '' },
    bankAccount: {
      accountHolder: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      ifsc: { type: String, default: '' },
      bankName: { type: String, default: '' },
    },
  },
  avgRating: { type: Number, default: 5.0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  welcomeEmailSent: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

userSchema.index({ location: '2dsphere' });
userSchema.index({ rentalPoints: -1 });

userSchema.pre('save', async function (next) {
  if (!this.userCode && this.name) {
    const clean = this.name.replace(/[^a-zA-Z]/g, '').toUpperCase();
    const prefix = (clean + 'XXXX').slice(0, 4);
    const count = await this.constructor.countDocuments();
    this.userCode = `${prefix}${String(count + 1).padStart(4, '0')}`;
  }
  if (this.isModified('passwordHash') && this.passwordHash && !this.passwordHash.startsWith('$2')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
  next();
});

export default mongoose.model('User', userSchema);

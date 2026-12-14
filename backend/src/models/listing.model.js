import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  itemCode: { type: String, unique: true, sparse: true },
  brand: { type: String, default: '' },
  modelName: { type: String, default: '' },
  about: { type: String, default: '' },
  description: { type: String, required: true },
  technicalPoints: { type: [String], default: [] },
  useCases: { type: [String], default: [] },
  category: {
    type: String,
    enum: [
      'cameras',
      'headphones',
      'audio',
      'tools',
      'camping',
      'electronics',
      'bikes',
      'sports',
      'party',
      'books',
      'other',
    ],
    required: true,
  },
  conditionStatus: {
    type: String,
    enum: ['Mint', 'Good', 'Fair', 'Worn'],
    default: 'Good',
  },
  conditionNotes: { type: String, default: '' },
  damageNotes: { type: String, default: '' },
  aiConditionReport: {
    score: { type: Number, default: 95 },
    verdict: { type: String, default: 'GOOD' },
    summary: { type: String, default: '' },
    recommendedPoints: { type: [String], default: [] },
    detectedIssues: { type: [String], default: [] },
    mismatchDetected: { type: Boolean, default: false },
    checkedAt: { type: Date },
  },
  pricingModel: { type: String, enum: ['day', 'month'], default: 'day' },
  pricePerDay: { type: Number, required: true, min: 0 },
  pricePerWeek: { type: Number, default: 0, min: 0 },
  pricePerMonth: { type: Number, default: 0, min: 0 },
  maxHostDays: { type: Number, default: 30, min: 1 },
  hostAvailableUntil: { type: Date },
  isPublished: { type: Boolean, default: false },
  securityDeposit: { type: Number, required: true, min: 0 },
  itemValue: { type: Number },
  images: { type: [String], required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [77.6412, 12.9718] },
    address: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
      full: { type: String, default: '' },
    },
  },
  rules: { type: String, default: '' },
  status: { type: String, enum: ['AVAILABLE', 'RENTED', 'PAUSED', 'DELETED'], default: 'AVAILABLE' },
  availableDates: [{ type: Date }],
  blockedDates: [{ type: Date }],
  avgRating: { type: Number, default: 5.0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  rentedCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

listingSchema.index({ location: '2dsphere' });
listingSchema.index({ title: 'text', description: 'text', brand: 'text', about: 'text' });
listingSchema.index({ category: 1, status: 1 });

export default mongoose.model('Listing', listingSchema);

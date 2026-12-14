import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: [
      'RENTAL_PAYOUT',
      'RENTAL_PAYMENT',
      'WALLET_TOPUP',
      'WITHDRAWAL_UPI',
      'WITHDRAWAL_BANK',
      'GIFT_CARD_REDEEM',
    ],
    required: true,
  },
  direction: { type: String, enum: ['CREDIT', 'DEBIT'], required: true },
  grossAmount: { type: Number, required: true },
  commissionRate: { type: Number, default: 0 },
  commissionAmount: { type: Number, default: 0 },
  netAmount: { type: Number, required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  title: { type: String, default: '' },
  methodLabel: { type: String, default: '' },
  couponCode: { type: String, default: '' },
  status: { type: String, enum: ['COMPLETED', 'PENDING', 'FAILED'], default: 'COMPLETED' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('WalletTransaction', walletTransactionSchema);

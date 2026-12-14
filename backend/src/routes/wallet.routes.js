import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import User from '../models/user.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';

const router = Router();

router.get(
  '/',
  verifyToken,
  asyncHandler(async (req, res) => {
    const [user, transactions] = await Promise.all([
      User.findById(req.user.id).select('name walletBalance totalEarned payoutMethods'),
      WalletTransaction.find({ user: req.user.id })
        .populate('listing', 'title images pricePerDay')
        .sort({ createdAt: -1 })
        .limit(50),
    ]);

    return successResponse(res, 200, 'Wallet fetched', {
      walletBalance: user?.walletBalance || 0,
      totalEarned: user?.totalEarned || 0,
      payoutMethods: user?.payoutMethods || {},
      transactions,
    });
  })
);

router.patch(
  '/payout-methods',
  verifyToken,
  asyncHandler(async (req, res) => {
    const { upiId, bankAccount } = req.body;
    const updates = {};
    if (upiId !== undefined) updates['payoutMethods.upiId'] = upiId;
    if (bankAccount !== undefined) updates['payoutMethods.bankAccount'] = bankAccount;

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true }).select(
      'payoutMethods walletBalance'
    );
    return successResponse(res, 200, 'Payout methods saved', { payoutMethods: user.payoutMethods });
  })
);

router.post(
  '/topup',
  verifyToken,
  asyncHandler(async (req, res) => {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      const err = new Error('Enter a valid top-up amount');
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { walletBalance: amount } },
      { new: true }
    );

    const tx = await WalletTransaction.create({
      user: req.user.id,
      type: 'WALLET_TOPUP',
      direction: 'CREDIT',
      grossAmount: amount,
      commissionRate: 0,
      commissionAmount: 0,
      netAmount: amount,
      title: 'Added to Rentlo Vault',
      methodLabel: req.body.methodLabel || 'UPI / Razorpay',
      status: 'COMPLETED',
    });

    return successResponse(res, 200, 'Vault topped up', {
      walletBalance: user.walletBalance,
      transaction: tx,
    });
  })
);

router.post(
  '/withdraw',
  verifyToken,
  asyncHandler(async (req, res) => {
    const amount = Number(req.body.amount);
    const { method = 'upi', destination = '' } = req.body;
    if (!amount || amount <= 0) {
      const err = new Error('Enter a valid withdrawal amount');
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findById(req.user.id);
    if (!user || (user.walletBalance || 0) < amount) {
      const err = new Error('Insufficient Rentlo Vault balance');
      err.statusCode = 400;
      throw err;
    }

    user.walletBalance -= amount;
    await user.save();

    const tx = await WalletTransaction.create({
      user: req.user.id,
      type: method === 'bank' ? 'WITHDRAWAL_BANK' : 'WITHDRAWAL_UPI',
      direction: 'DEBIT',
      grossAmount: amount,
      commissionRate: 0,
      commissionAmount: 0,
      netAmount: amount,
      title: method === 'bank' ? 'Bank Withdrawal' : 'UPI Withdrawal',
      methodLabel: destination || (method === 'bank' ? 'Linked Bank Account' : 'Linked UPI ID'),
      status: 'COMPLETED',
    });

    return successResponse(res, 200, 'Withdrawal initiated', {
      walletBalance: user.walletBalance,
      transaction: tx,
    });
  })
);

router.post(
  '/redeem-coupon',
  verifyToken,
  asyncHandler(async (req, res) => {
    const amount = Number(req.body.amount);
    const { brand = 'Amazon' } = req.body;
    if (!amount || amount <= 0) {
      const err = new Error('Enter a valid coupon amount');
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findById(req.user.id);
    if (!user || (user.walletBalance || 0) < amount) {
      const err = new Error('Insufficient Rentlo Vault balance');
      err.statusCode = 400;
      throw err;
    }

    user.walletBalance -= amount;
    await user.save();

    const prefix = brand.slice(0, 3).toUpperCase();
    const code = `${prefix}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const tx = await WalletTransaction.create({
      user: req.user.id,
      type: 'GIFT_CARD_REDEEM',
      direction: 'DEBIT',
      grossAmount: amount,
      commissionRate: 0,
      commissionAmount: 0,
      netAmount: amount,
      title: `${brand} Gift Card (₹${amount})`,
      methodLabel: `1:1 Coupon · Code: ${code}`,
      couponCode: code,
      status: 'COMPLETED',
    });

    return successResponse(res, 200, `${brand} ₹${amount} Gift Card redeemed!`, {
      walletBalance: user.walletBalance,
      couponCode: code,
      transaction: tx,
    });
  })
);

export default router;

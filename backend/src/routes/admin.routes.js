import { Router } from 'express';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import Booking from '../models/booking.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import Notification from '../models/notification.model.js';
import Dispute from '../models/dispute.model.js';

const router = Router();

const verifyAdminAccess = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_KEY || 'rentlo-admin-2026';
  if (adminKey && adminKey === expectedKey) {
    return next();
  }
  return verifyToken(req, res, () => requireRole('admin')(req, res, next));
};

router.get(
  '/overview',
  verifyAdminAccess,
  asyncHandler(async (req, res) => {
    const [users, listings, bookings, transactions, notifications, disputes] = await Promise.all([
      User.find()
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      Listing.find()
        .populate('owner', 'name userCode email')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      Booking.find()
        .populate('listing', 'title itemCode category pricingModel')
        .populate('renter', 'name userCode email')
        .populate('owner', 'name userCode email')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      WalletTransaction.find()
        .populate('user', 'name userCode email')
        .sort({ createdAt: -1 })
        .limit(150)
        .lean(),
      Notification.find()
        .populate('recipient', 'name userCode')
        .sort({ createdAt: -1 })
        .limit(60)
        .lean(),
      Dispute.find()
        .populate('raisedBy', 'name email')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    const liveListings = listings.filter((l) => l.isPublished && l.status === 'AVAILABLE').length;
    const rentedListings = listings.filter((l) => l.status === 'RENTED').length;
    const activeRentals = bookings.filter((b) => b.status === 'ACTIVE').length;
    const confirmedRentals = bookings.filter((b) => b.status === 'CONFIRMED').length;
    const completedRentals = bookings.filter(
      (b) => b.status === 'COMPLETED' || b.status === 'RETURNED'
    ).length;

    let grossRevenue = 0;
    let platformCommission = 0;
    let depositsHeld = 0;
    for (const b of bookings) {
      if (['CONFIRMED', 'ACTIVE', 'RETURNED', 'COMPLETED'].includes(b.status)) {
        grossRevenue += Number(b.totalAmount || 0);
        const rate = b.durationType === 'month' ? 0.2 : 0.02;
        const baseRental = Math.max(0, Number(b.totalAmount || 0) - Number(b.depositAmount || 0));
        platformCommission += Number(b.platformFee || Math.round(baseRental * rate));
      }
      if (['CONFIRMED', 'ACTIVE'].includes(b.status)) {
        depositsHeld += Number(b.depositAmount || 0);
      }
    }

    const vaultLiability = users.reduce((acc, u) => acc + Number(u.walletBalance || 0), 0);
    const withdrawnAmount = transactions
      .filter((t) => ['WITHDRAW_UPI', 'WITHDRAW_BANK'].includes(t.type))
      .reduce((acc, t) => acc + Math.abs(Number(t.amount || 0)), 0);
    const couponsRedeemed = transactions
      .filter((t) => t.type === 'REDEEM_COUPON')
      .reduce((acc, t) => acc + Math.abs(Number(t.amount || 0)), 0);

    const catMap = {};
    for (const l of listings) {
      const c = l.category || 'other';
      if (!catMap[c]) catMap[c] = { category: c, count: 0, rented: 0, live: 0 };
      catMap[c].count += 1;
      if (l.status === 'RENTED') catMap[c].rented += 1;
      if (l.isPublished) catMap[c].live += 1;
    }

    // 7-day activity chart
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const now = Date.now();
    const dailyActivity = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now - (6 - i) * 86400000);
      const key = d.toISOString().slice(0, 10);
      const count =
        bookings.filter((b) => new Date(b.createdAt).toISOString().slice(0, 10) === key).length +
        listings.filter((l) => new Date(l.createdAt).toISOString().slice(0, 10) === key).length;
      return {
        d: dayLabels[d.getDay()],
        full: d.toLocaleDateString('en-US', { weekday: 'long' }),
        count,
        v: Math.min(100, Math.max(18, count * 22)),
      };
    });

    return successResponse(res, 200, 'Admin overview fetched', {
      summary: {
        totalUsers: users.length,
        totalListings: listings.length,
        liveListings,
        rentedListings,
        totalBookings: bookings.length,
        confirmedRentals,
        activeRentals,
        completedRentals,
        grossRevenue,
        platformCommission,
        depositsHeld,
        vaultLiability,
        withdrawnAmount,
        couponsRedeemed,
        openDisputes: disputes.filter((d) => d.status !== 'RESOLVED').length,
      },
      categoryBreakdown: Object.values(catMap).sort((a, b) => b.count - a.count),
      dailyActivity,
      users,
      listings,
      bookings,
      transactions,
      notifications,
      disputes,
    });
  })
);

router.patch(
  '/listings/:listingId/toggle',
  verifyAdminAccess,
  asyncHandler(async (req, res) => {
    const listing = await Listing.findById(req.params.listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }
    listing.isPublished = !listing.isPublished;
    await listing.save();
    return successResponse(res, 200, 'Listing visibility toggled', { listing });
  })
);

router.get(
  '/kyc/pending',
  verifyAdminAccess,
  asyncHandler(async (req, res) => {
    const users = await User.find({ kycStatus: 'PENDING' }).select('-passwordHash').lean();
    return successResponse(res, 200, 'Pending KYC users fetched', { users });
  })
);

router.patch(
  '/kyc/:userId',
  verifyAdminAccess,
  asyncHandler(async (req, res) => {
    const { kycStatus } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { kycStatus },
      { new: true }
    ).select('-passwordHash');
    return successResponse(res, 200, 'KYC status updated', { user });
  })
);

router.get(
  '/disputes',
  verifyAdminAccess,
  asyncHandler(async (req, res) => {
    const disputes = await Dispute.find()
      .populate('raisedBy', 'name email')
      .populate('booking')
      .sort({ createdAt: -1 })
      .lean();
    return successResponse(res, 200, 'Disputes fetched', { disputes });
  })
);

export default router;

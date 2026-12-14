import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  createBooking,
  updateBookingStatus,
  getBookingsForUser,
} from '../services/booking.service.js';
import Booking from '../models/booking.model.js';

import crypto from 'crypto';
import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import { createNotification } from '../services/notification.service.js';

export const createBookingController = asyncHandler(async (req, res) => {
  const { listingId, startDate, endDate, durationType, renterNote } = req.body;
  const booking = await createBooking({
    listingId,
    renterId: req.user.id,
    startDate,
    endDate,
    durationType,
    renterNote,
  });
  return successResponse(res, 201, 'Booking created', { booking });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('listing', 'title images pricePerDay')
    .populate('renter', 'name avatar phone')
    .populate('owner', 'name avatar phone');
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  return successResponse(res, 200, 'Booking fetched', { booking });
});

export const updateBookingStatusController = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await updateBookingStatus(req.params.id, req.user.id, status, req.user.role);
  return successResponse(res, 200, 'Booking status updated', { booking });
});

export const handoverInspection = asyncHandler(async (req, res) => {
  const photos = (req.files || []).map((f) => f.path);
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { handoverPhotos: photos, status: 'ACTIVE' },
    { new: true }
  );
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  return successResponse(res, 200, 'Handover recorded', { booking });
});

export const returnInspection = asyncHandler(async (req, res) => {
  const photos = (req.files || []).map((f) => f.path);
  const { returnCondition } = req.body;
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { returnPhotos: photos, returnCondition, status: 'RETURNED' },
    { new: true }
  );
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  return successResponse(res, 200, 'Return recorded', { booking });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await getBookingsForUser(req.user.id, page, limit);
  return successResponse(res, 200, 'Bookings fetched', result);
});

export const scanHandoverQR = asyncHandler(async (req, res) => {
  const { qrCodeToken } = req.body;
  if (!qrCodeToken) {
    const err = new Error('QR code token is required');
    err.statusCode = 400;
    throw err;
  }

  const booking = await Booking.findOne({ qrCodeToken: qrCodeToken.trim().toUpperCase() });
  if (!booking) {
    const err = new Error('No booking found for this QR code');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date();
  const returnDueAt = new Date(now.getTime() + (booking.totalDays || 1) * 24 * 60 * 60 * 1000);
  const returnQrToken = `RTN-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${booking._id.toString().slice(-4).toUpperCase()}`;

  booking.status = 'ACTIVE';
  booking.handoverAt = now;
  booking.returnDueAt = returnDueAt;
  booking.returnQrToken = returnQrToken;
  await booking.save();

  // Award leaderboard points & increment counters (renter +5 pts per rental)
  await Promise.all([
    User.findByIdAndUpdate(booking.owner, { $inc: { rentalPoints: 20, itemsLentCount: 1 } }),
    User.findByIdAndUpdate(booking.renter, { $inc: { rentalPoints: 5, itemsRentedCount: 1 } }),
    Listing.findByIdAndUpdate(booking.listing, {
      status: 'RENTED',
      isPublished: false,
      $inc: { rentedCount: 1 },
    }),
  ]);

  const populated = await Booking.findById(booking._id)
    .populate('listing', 'title images pricePerDay')
    .populate('renter', 'name avatar')
    .populate('owner', 'name avatar');

  const listingTitle = populated?.listing?.title || 'the item';
  await Promise.all([
    createNotification({
      io: req.app.get('io'),
      recipientId: booking.owner,
      type: 'BOOKING_ACTIVE',
      title: `Wohoo! Your ${listingTitle} is out on rent! 🎉`,
      message: `${populated?.renter?.name || 'Renter'} scanned the handover pass. Rental timer is now live!`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    }),
    createNotification({
      io: req.app.get('io'),
      recipientId: booking.renter,
      type: 'BOOKING_ACTIVE',
      title: `Yaay! Enjoy your ${listingTitle}! ✨`,
      message: `Handover confirmed! Your rental timer has started.`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    }),
  ]);

  return successResponse(res, 200, 'Handover confirmed via QR scan', { booking: populated });
});

export const saveMeetingSummary = asyncHandler(async (req, res) => {
  const { summary, agreedTerms, pickupDetails } = req.body;
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    {
      meetingSummary: {
        summary,
        agreedTerms: agreedTerms || [],
        pickupDetails: pickupDetails || '',
        generatedAt: new Date(),
      },
    },
    { new: true }
  );
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  return successResponse(res, 200, 'Meeting summary saved', { booking });
});

export const requestBookingExtension = asyncHandler(async (req, res) => {
  const extraDays = Math.max(1, Math.min(30, Number(req.body.extraDays) || 1));
  const booking = await Booking.findById(req.params.id).populate('listing', 'title pricePerDay pricingModel');
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  if (booking.renter.toString() !== req.user.id) {
    const err = new Error('Only the renter can request an extension');
    err.statusCode = 403;
    throw err;
  }
  if (booking.status !== 'ACTIVE') {
    const err = new Error('Extensions can only be requested on active rentals');
    err.statusCode = 400;
    throw err;
  }

  const dailyRate = booking.listing?.pricePerDay || Math.round((booking.rentalFee || 100) / Math.max(1, booking.totalDays));
  const extraRentalFee = dailyRate * extraDays;
  const feeRate = booking.durationType === 'month' ? 0.2 : 0.02;
  const extraAmount = Math.round(extraRentalFee * (1 + feeRate));

  booking.extensionRequest = {
    status: 'PENDING',
    extraDays,
    extraAmount,
    requestedAt: new Date(),
  };
  await booking.save();

  await createNotification({
    io: req.app.get('io'),
    recipientId: booking.owner,
    type: 'EXTENSION_REQUEST',
    title: 'Rental Extension Requested',
    message: `Renter wants +${extraDays} day(s) for ${booking.listing?.title || 'your item'} (₹${extraAmount}).`,
    link: '/rentals',
    metadata: { bookingId: booking._id, extraDays, extraAmount },
  });

  return successResponse(res, 200, 'Extension request sent to host', { booking });
});

export const respondBookingExtension = asyncHandler(async (req, res) => {
  const { action } = req.body; // 'APPROVE' | 'DECLINE'
  const booking = await Booking.findById(req.params.id).populate('listing', 'title pricePerDay');
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  if (booking.owner.toString() !== req.user.id) {
    const err = new Error('Only the host can respond to extension requests');
    err.statusCode = 403;
    throw err;
  }
  if (booking.extensionRequest?.status !== 'PENDING') {
    const err = new Error('No pending extension request');
    err.statusCode = 400;
    throw err;
  }

  const { extraDays, extraAmount } = booking.extensionRequest;
  if (action === 'APPROVE') {
    const renter = await User.findById(booking.renter);
    if (renter && (renter.walletBalance || 0) >= extraAmount) {
      await User.findByIdAndUpdate(booking.renter, { $inc: { walletBalance: -extraAmount } });
    }
    const feeRate = booking.durationType === 'month' ? 0.2 : 0.02;
    const hostNet = Math.max(0, Math.round(extraAmount * (1 - feeRate)));
    await User.findByIdAndUpdate(booking.owner, {
      $inc: { walletBalance: hostNet, totalEarned: hostNet },
    });
    await WalletTransaction.create([
      {
        user: booking.renter,
        type: 'RENTAL_PAYMENT',
        direction: 'DEBIT',
        grossAmount: extraAmount,
        commissionRate: feeRate * 100,
        commissionAmount: extraAmount - hostNet,
        netAmount: extraAmount,
        listing: booking.listing?._id,
        booking: booking._id,
        title: `Extension (+${extraDays}d) · ${booking.listing?.title || 'Item'}`,
        methodLabel: 'Extension approved',
        status: 'COMPLETED',
      },
      {
        user: booking.owner,
        type: 'RENTAL_EARNING',
        direction: 'CREDIT',
        grossAmount: extraAmount,
        commissionRate: feeRate * 100,
        commissionAmount: extraAmount - hostNet,
        netAmount: hostNet,
        listing: booking.listing?._id,
        booking: booking._id,
        title: `Extension earned (+${extraDays}d) · ${booking.listing?.title || 'Item'}`,
        methodLabel: `${feeRate * 100}% platform fee deducted`,
        status: 'COMPLETED',
      },
    ]);

    const baseDue = booking.returnDueAt ? new Date(booking.returnDueAt).getTime() : Date.now();
    booking.returnDueAt = new Date(baseDue + extraDays * 24 * 60 * 60 * 1000);
    booking.totalDays += extraDays;
    booking.totalAmount += extraAmount;
    booking.extensionRequest.status = 'APPROVED';
    booking.extensionRequest.respondedAt = new Date();
    await booking.save();

    await createNotification({
      io: req.app.get('io'),
      recipientId: booking.renter,
      type: 'EXTENSION_APPROVED',
      title: 'Extension Approved!',
      message: `Your +${extraDays} day(s) extension for ${booking.listing?.title || 'item'} was approved (₹${extraAmount}).`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    });
  } else {
    booking.extensionRequest.status = 'DECLINED';
    booking.extensionRequest.respondedAt = new Date();
    await booking.save();

    await createNotification({
      io: req.app.get('io'),
      recipientId: booking.renter,
      type: 'EXTENSION_DECLINED',
      title: 'Extension Declined',
      message: `Host declined extension for ${booking.listing?.title || 'item'}. Please return it using your Return QR Pass.`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    });
  }

  return successResponse(res, 200, `Extension ${action === 'APPROVE' ? 'approved' : 'declined'}`, { booking });
});

export const scanReturnQR = asyncHandler(async (req, res) => {
  const { returnQrToken, bookingId } = req.body;
  const booking = await Booking.findOne(
    returnQrToken ? { returnQrToken } : { _id: bookingId }
  ).populate('listing', 'title');

  if (!booking) {
    const err = new Error('Invalid Return QR pass');
    err.statusCode = 404;
    throw err;
  }
  if (booking.owner.toString() !== req.user.id) {
    const err = new Error('Only the host can scan the Return QR pass');
    err.statusCode = 403;
    throw err;
  }
  if (booking.status !== 'ACTIVE') {
    const err = new Error('Only active rentals can be marked returned via Return QR');
    err.statusCode = 400;
    throw err;
  }

  booking.status = 'COMPLETED';
  booking.returnedAt = new Date();
  await booking.save();

  await Listing.findByIdAndUpdate(booking.listing?._id || booking.listing, {
    status: 'AVAILABLE',
  });

  const listingTitle = booking.listing?.title || 'the item';
  await Promise.all([
    createNotification({
      io: req.app.get('io'),
      recipientId: booking.renter,
      type: 'RETURN_CONFIRMED',
      title: 'Return Confirmed! Leave a Review ⭐',
      message: `Host scanned your Return QR Pass for ${listingTitle}. Rental completed — rate your experience!`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    }),
    createNotification({
      io: req.app.get('io'),
      recipientId: booking.owner,
      type: 'RETURN_CONFIRMED',
      title: 'Item Returned! Rate Renter ⭐',
      message: `You confirmed the return of ${listingTitle}. Leave a quick review for the renter!`,
      link: '/rentals',
      metadata: { bookingId: booking._id },
    }),
  ]);

  return successResponse(res, 200, 'Return confirmed via Return QR Pass', { booking });
});

export const endRentalEarly = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('listing', 'title');
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  if (booking.renter.toString() !== req.user.id) {
    const err = new Error('Only the renter can end this rental');
    err.statusCode = 403;
    throw err;
  }
  if (booking.status !== 'ACTIVE') {
    const err = new Error('Only active rentals can be ended');
    err.statusCode = 400;
    throw err;
  }

  if (!booking.returnQrToken) {
    booking.returnQrToken = crypto.randomBytes(16).toString('hex');
  }
  booking.returnRequested = true;
  booking.returnRequestedAt = new Date();
  await booking.save();

  await createNotification({
    io: req.app.get('io'),
    recipientId: booking.owner,
    type: 'RETURN_REQUESTED',
    title: 'Return QR Pass Ready 📱',
    message: `Renter wants to return ${booking.listing?.title || 'your item'} — scan their Return QR Pass to complete!`,
    link: '/rentals',
    metadata: { bookingId: booking._id },
  });

  return successResponse(
    res,
    200,
    'Return QR Pass ready! Ask the host to scan it to complete the return.',
    { booking }
  );
});

import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  createBooking,
  updateBookingStatus,
  getBookingsForUser,
} from '../services/booking.service.js';
import Booking from '../models/booking.model.js';

import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';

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

  booking.status = 'ACTIVE';
  booking.handoverAt = now;
  booking.returnDueAt = returnDueAt;
  await booking.save();

  // Award leaderboard points & increment counters (renter +5 pts per rental)
  await Promise.all([
    User.findByIdAndUpdate(booking.owner, { $inc: { rentalPoints: 20, itemsLentCount: 1 } }),
    User.findByIdAndUpdate(booking.renter, { $inc: { rentalPoints: 5, itemsRentedCount: 1 } }),
    Listing.findByIdAndUpdate(booking.listing, { $inc: { rentedCount: 1 } }),
  ]);

  const populated = await Booking.findById(booking._id)
    .populate('listing', 'title images pricePerDay')
    .populate('renter', 'name avatar')
    .populate('owner', 'name avatar');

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

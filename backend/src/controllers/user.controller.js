import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import Booking from '../models/booking.model.js';

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const user = await User.findById(userId).select('-passwordHash');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return successResponse(res, 200, 'User profile fetched', { user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, role, bio, location } = req.body;
  const updateFields = {};
  if (name !== undefined) updateFields.name = name;
  if (phone !== undefined) updateFields.phone = phone;
  if (address !== undefined) updateFields.address = address;
  if (role !== undefined) updateFields.role = role;
  if (bio !== undefined) updateFields.bio = bio;
  if (location !== undefined) updateFields.location = location;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    updateFields,
    { new: true, runValidators: true }
  ).select('-passwordHash');
  return successResponse(res, 200, 'Profile updated', { user });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'name userCode avatar bio address.city address.state address.full kycStatus rentalPoints itemsLentCount itemsRentedCount avgRating reviewCount createdAt'
  );
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  const listings = await Listing.find({ owner: user._id, status: { $ne: 'DELETED' } }).sort({
    createdAt: -1,
  });
  return successResponse(res, 200, 'Public profile fetched', { user, listings });
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const users = await User.find({
    isActive: true,
    email: { $not: /@rentlo\.app$/i },
  })
    .select('name avatar bio address rentalPoints itemsLentCount itemsRentedCount avgRating reviewCount kycStatus')
    .sort({ rentalPoints: -1, itemsLentCount: -1 })
    .limit(20);
  return successResponse(res, 200, 'Leaderboard fetched', { leaderboard: users });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const avatarUrl = req.file?.path;
  if (!avatarUrl) {
    const err = new Error('No file uploaded');
    err.statusCode = 400;
    throw err;
  }
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: avatarUrl },
    { new: true }
  ).select('-passwordHash');
  return successResponse(res, 200, 'Avatar updated', { avatarUrl: user.avatar });
});

export const uploadKYC = asyncHandler(async (req, res) => {
  const docUrl = req.file?.path;
  if (!docUrl) {
    const err = new Error('No file uploaded');
    err.statusCode = 400;
    throw err;
  }
  const { kycDocType, kycDocNumber } = req.body;
  await User.findByIdAndUpdate(req.user.id, {
    kycDocUrl: docUrl,
    kycDocType,
    kycDocNumber,
    kycStatus: 'PENDING',
  });
  return successResponse(res, 200, 'KYC document uploaded, pending verification', {});
});

export const getMyListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ owner: req.user.id }).sort({ createdAt: -1 });
  return successResponse(res, 200, 'Listings fetched', { listings });
});

export const getMyBookingsAsRenter = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ renter: req.user.id })
    .populate('listing', 'title images pricePerDay')
    .populate('owner', 'name avatar')
    .sort({ createdAt: -1 });
  return successResponse(res, 200, 'Bookings fetched', { bookings });
});

export const getMyBookingsAsOwner = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ owner: req.user.id })
    .populate('listing', 'title images pricePerDay')
    .populate('renter', 'name avatar')
    .sort({ createdAt: -1 });
  return successResponse(res, 200, 'Bookings fetched', { bookings });
});

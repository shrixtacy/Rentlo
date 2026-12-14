import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  createListing,
  searchListings,
  getListingById,
  updateListing,
  deleteListing,
  checkAvailability,
} from '../services/listing.service.js';
import Listing from '../models/listing.model.js';
import Booking from '../models/booking.model.js';
import { notifyNearbyUsersForListing } from '../services/notification.service.js';

export const createListingController = asyncHandler(async (req, res) => {
  const uploadedUrls = (req.files || []).map((f) => f.path);
  const bodyImages = Array.isArray(req.body.images)
    ? req.body.images
    : req.body.images
    ? [req.body.images]
    : [];
  const imageUrls = uploadedUrls.length > 0 ? uploadedUrls : bodyImages;
  const listing = await createListing(req.user.id, req.body, imageUrls);
  return successResponse(res, 201, 'Listing created', { listing });
});

export const getListings = asyncHandler(async (req, res) => {
  const result = await searchListings(req.query);
  return successResponse(res, 200, 'Listings fetched', result);
});

export const getListingByIdController = asyncHandler(async (req, res) => {
  const listing = await getListingById(req.params.id);
  return successResponse(res, 200, 'Listing fetched', { listing });
});

export const updateListingController = asyncHandler(async (req, res) => {
  const listing = await updateListing(req.params.id, req.user.id, req.body);
  return successResponse(res, 200, 'Listing updated', { listing });
});

export const deleteListingController = asyncHandler(async (req, res) => {
  await deleteListing(req.params.id, req.user.id);
  return successResponse(res, 200, 'Listing deleted', {});
});

export const checkAvailabilityController = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const result = await checkAvailability(req.params.id, startDate, endDate);
  return successResponse(res, 200, 'Availability checked', result);
});

export const toggleListingVisibility = asyncHandler(async (req, res) => {
  const { isPublished, maxHostDays } = req.body;
  const listing = await Listing.findOne({ _id: req.params.id, owner: req.user.id });
  if (!listing) {
    const err = new Error('Listing not found or not authorized');
    err.statusCode = 404;
    throw err;
  }

  listing.isPublished = Boolean(isPublished);
  if (maxHostDays) {
    listing.maxHostDays = Number(maxHostDays);
    listing.hostAvailableUntil = new Date(Date.now() + Number(maxHostDays) * 24 * 60 * 60 * 1000);
  } else if (listing.isPublished && (!listing.hostAvailableUntil || listing.hostAvailableUntil < new Date())) {
    listing.hostAvailableUntil = new Date(
      Date.now() + (listing.maxHostDays || 30) * 24 * 60 * 60 * 1000
    );
  }
  await listing.save();
  if (listing.isPublished) {
    notifyNearbyUsersForListing({ io: req.app.get('io'), listing, ownerId: req.user.id });
  }
  return successResponse(res, 200, 'Listing visibility updated', { listing });
});

export const getRentalHotspots = asyncHandler(async (req, res) => {
  const activeBookings = await Booking.find({ status: { $in: ['CONFIRMED', 'ACTIVE'] } })
    .populate('listing', 'title images pricePerDay location category conditionStatus avgRating')
    .populate('renter', 'name location address')
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  const hotspots = activeBookings
    .filter((b) => b.listing)
    .map((b) => ({
      _id: b._id,
      listingId: b.listing._id,
      title: b.listing.title,
      images: b.listing.images,
      pricePerDay: b.listing.pricePerDay,
      status: b.status,
      renterName: b.renter?.name?.split(' ')[0] || 'Neighbor',
      coordinates:
        b.renter?.location?.coordinates?.length === 2
          ? b.renter.location.coordinates
          : b.listing.location?.coordinates || [77.6412, 12.9718],
      address: b.renter?.address?.city || b.listing.location?.address?.full || 'Nearby',
      returnDueAt: b.returnDueAt,
    }));

  return successResponse(res, 200, 'Rental hotspots fetched', { hotspots });
});

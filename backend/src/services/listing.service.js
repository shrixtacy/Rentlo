import Listing from '../models/listing.model.js';
import User from '../models/user.model.js';

export const createListing = async (ownerId, data, imageUrls) => {
  let owner = await User.findById(ownerId);
  if (owner && !owner.userCode) {
    const clean = (owner.name || 'USER').replace(/[^a-zA-Z]/g, '').toUpperCase();
    const prefix = (clean + 'XXXX').slice(0, 4);
    const count = await User.countDocuments();
    owner.userCode = `${prefix}${String(count + 1).padStart(4, '0')}`;
    await owner.save();
  }

  owner = await User.findByIdAndUpdate(
    ownerId,
    { $inc: { nextItemSeq: 1, rentalPoints: 20 } },
    { new: true }
  );

  const seq = owner?.nextItemSeq || 1;
  const userCode = owner?.userCode || 'RENT0001';
  const itemCode = `${userCode}${String(seq).padStart(4, '0')}`;

  const maxHostDays = Number(data.maxHostDays) || 30;
  const hostAvailableUntil = new Date(Date.now() + maxHostDays * 24 * 60 * 60 * 1000);

  const listing = await Listing.create({
    ...data,
    owner: ownerId,
    itemCode,
    maxHostDays,
    hostAvailableUntil,
    isPublished: data.isPublished === true,
    images: imageUrls,
    status: 'AVAILABLE',
  });
  return listing;
};

export const searchListings = async ({
  category,
  q,
  minPrice,
  maxPrice,
  lat,
  lng,
  radius = 10000,
  sort = '-createdAt',
  page = 1,
  limit = 20,
} = {}) => {
  const now = new Date();
  const query = {
    status: 'AVAILABLE',
    isPublished: true,
    $or: [{ hostAvailableUntil: null }, { hostAvailableUntil: { $gt: now } }],
  };

  if (lat && lng) {
    query.location = {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: parseInt(radius),
      },
    };
  }

  if (category) {
    query.category = category;
  }

  if (q && typeof q === 'string') {
    const trimmedQ = q.trim().slice(0, 80);
    if (trimmedQ) query.$text = { $search: trimmedQ };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.pricePerDay = {};
    if (minPrice !== undefined) query.pricePerDay.$gte = Math.max(0, parseFloat(minPrice) || 0);
    if (maxPrice !== undefined) query.pricePerDay.$lte = Math.max(0, parseFloat(maxPrice) || 0);
  }

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (safePage - 1) * safeLimit;

  const [listings, total] = await Promise.all([
    Listing.find(query)
      .populate('owner', 'name userCode avatar avgRating rentalPoints itemsLentCount kycStatus')
      .sort(sort)
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Listing.countDocuments(query),
  ]);

  return {
    listings,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  };
};

export const getListingById = async (id) => {
  const listing = await Listing.findById(id).populate('owner', 'name avatar avgRating');
  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }
  return listing;
};

export const updateListing = async (id, ownerId, updates) => {
  const listing = await Listing.findOneAndUpdate(
    { _id: id, owner: ownerId },
    updates,
    { new: true, runValidators: true }
  );
  if (!listing) {
    const err = new Error('Listing not found or not authorized');
    err.statusCode = 404;
    throw err;
  }
  return listing;
};

export const deleteListing = async (id, ownerId) => {
  const listing = await Listing.findOneAndUpdate(
    { _id: id, owner: ownerId },
    { status: 'DELETED' },
    { new: true }
  );
  if (!listing) {
    const err = new Error('Listing not found or not authorized');
    err.statusCode = 404;
    throw err;
  }
  return listing;
};

export const checkAvailability = async (id, startDate, endDate) => {
  const listing = await Listing.findById(id);
  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  const blockedTimes = listing.blockedDates.map((d) => new Date(d).getTime());
  const rangeMs = end.getTime() - start.getTime();
  const totalDays = Math.ceil(rangeMs / (1000 * 60 * 60 * 24));

  let available = true;
  for (let i = 0; i < totalDays; i++) {
    const day = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    if (blockedTimes.includes(day.getTime())) {
      available = false;
      break;
    }
  }

  const rentalFee = totalDays * listing.pricePerDay;
  const serviceFee = rentalFee * 0.05;
  const securityDeposit = listing.securityDeposit;
  const totalAmount = rentalFee + securityDeposit + serviceFee;

  return {
    available,
    breakdown: {
      totalDays,
      rentalFee,
      serviceFee,
      securityDeposit,
      totalAmount,
    },
  };
};

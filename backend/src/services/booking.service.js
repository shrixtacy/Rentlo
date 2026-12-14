import Listing from '../models/listing.model.js';
import Booking from '../models/booking.model.js';

const getDatesInRange = (startDate, endDate) => {
  const dates = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  for (let i = 0; i < totalDays; i++) {
    dates.push(new Date(start.getTime() + i * 24 * 60 * 60 * 1000));
  }
  return dates;
};

export const createBooking = async ({
  listingId,
  renterId,
  startDate,
  endDate,
  durationType = 'day',
  renterNote,
}) => {
  const listing = await Listing.findById(listingId);
  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }
  if (listing.status !== 'AVAILABLE') {
    const err = new Error('Listing is not available');
    err.statusCode = 400;
    throw err;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));

  const blockedTimes = listing.blockedDates.map((d) => new Date(d).getTime());
  for (let i = 0; i < totalDays; i++) {
    const day = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    if (blockedTimes.includes(day.getTime())) {
      const err = new Error('Selected dates are not available');
      err.statusCode = 400;
      throw err;
    }
  }

  let rentalFee = totalDays * listing.pricePerDay;
  if (durationType === 'week') {
    const weeks = Math.max(1, Math.ceil(totalDays / 7));
    rentalFee = weeks * (listing.pricePerWeek || listing.pricePerDay * 6);
  } else if (durationType === 'month') {
    const months = Math.max(1, Math.ceil(totalDays / 30));
    rentalFee = months * (listing.pricePerMonth || listing.pricePerDay * 22);
  }

  const commissionRate = durationType === 'month' ? 0.2 : 0.02;
  const serviceFee = Math.round(rentalFee * commissionRate);
  const securityDeposit = listing.securityDeposit || 0;
  const totalAmount = rentalFee + securityDeposit + serviceFee;
  const paymentDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const booking = await Booking.create({
    listing: listingId,
    renter: renterId,
    owner: listing.owner,
    startDate: start,
    endDate: end,
    durationType,
    totalDays,
    rentalFee,
    serviceFee,
    securityDeposit,
    totalAmount,
    renterNote,
    paymentDeadline,
    status: 'PENDING',
  });

  const newDates = getDatesInRange(start, end);
  await Listing.findByIdAndUpdate(listingId, { $push: { blockedDates: { $each: newDates } } });

  return booking;
};

export const updateBookingStatus = async (bookingId, userId, status, role) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }

  const ownerTransitions = ['APPROVED', 'REJECTED', 'COMPLETED'];
  const renterTransitions = ['CANCELLED'];
  const eitherTransitions = ['ACTIVE', 'RETURNED'];

  const ownerId = booking.owner.toString();
  const renterId = booking.renter.toString();

  if (ownerTransitions.includes(status) && ownerId !== userId) {
    const err = new Error('Only the owner can perform this action');
    err.statusCode = 403;
    throw err;
  }
  if (renterTransitions.includes(status) && renterId !== userId) {
    const err = new Error('Only the renter can perform this action');
    err.statusCode = 403;
    throw err;
  }
  if (eitherTransitions.includes(status) && ownerId !== userId && renterId !== userId) {
    const err = new Error('Not authorized to perform this action');
    err.statusCode = 403;
    throw err;
  }

  booking.status = status;
  await booking.save();

  if (status === 'RETURNED' || status === 'COMPLETED' || status === 'REJECTED' || status === 'CANCELLED') {
    await Listing.findByIdAndUpdate(booking.listing, { status: 'AVAILABLE' });
  }

  if (status === 'REJECTED' || status === 'CANCELLED') {
    const datesToRemove = getDatesInRange(booking.startDate, booking.endDate);
    const removeTimestamps = datesToRemove.map((d) => d.getTime());
    const listing = await Listing.findById(booking.listing);
    if (listing) {
      listing.blockedDates = listing.blockedDates.filter(
        (d) => !removeTimestamps.includes(new Date(d).getTime())
      );
      await listing.save();
    }
  }

  return booking;
};

export const getBookingsForUser = async (userId, page = 1, limit = 30) => {
  const [asRenter, asOwner] = await Promise.all([
    Booking.find({ renter: userId })
      .populate('listing', 'title images pricePerDay location securityDeposit')
      .populate('renter', 'name avatar phone')
      .populate('owner', 'name avatar phone rentalPoints avgRating')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit)),
    Booking.find({ owner: userId })
      .populate('listing', 'title images pricePerDay location securityDeposit')
      .populate('renter', 'name avatar phone')
      .populate('owner', 'name avatar phone rentalPoints avgRating')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit)),
  ]);

  return {
    asRenter,
    asOwner,
    bookings: asRenter,
  };
};

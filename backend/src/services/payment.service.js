import crypto from 'crypto';
import Booking from '../models/booking.model.js';
import Payment from '../models/payment.model.js';
import User from '../models/user.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import Listing from '../models/listing.model.js';
import { razorpayInstance } from '../configs/razorpay.config.js';
import { createNotification } from './notification.service.js';

const isRealRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  return keyId && keyId !== 'your_razorpay_key_id' && keyId !== 'placeholder';
};

export const createRazorpayOrder = async (bookingId, renterId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  if (booking.renter.toString() !== renterId) {
    const err = new Error('Not authorized');
    err.statusCode = 403;
    throw err;
  }

  let orderId;
  const amount = Math.round(booking.totalAmount * 100);
  if (!Number.isFinite(amount) || amount < 100) {
    const err = new Error('Minimum payable amount is ₹1 (100 paise)');
    err.statusCode = 400;
    throw err;
  }
  const currency = 'INR';

  if (isRealRazorpay() && razorpayInstance) {
    const order = await razorpayInstance.orders.create({
      amount,
      currency,
      receipt: bookingId.toString(),
    });
    orderId = order.id;
  } else {
    orderId = 'mock_order_' + Date.now();
  }

  await Payment.create({
    booking: bookingId,
    renter: renterId,
    razorpayOrderId: orderId,
    amount: booking.totalAmount,
    currency,
    status: 'PENDING',
    breakdown: {
      rentAmount: booking.rentalFee,
      depositAmount: booking.securityDeposit,
      serviceFee: booking.serviceFee,
    },
  });

  return {
    orderId,
    amount,
    currency,
    keyId: isRealRazorpay() ? process.env.RAZORPAY_KEY_ID : 'mock',
  };
};

export const verifyPayment = async ({ bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  if (!bookingId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    const err = new Error('Missing payment verification fields');
    err.statusCode = 400;
    throw err;
  }
  const isMock = razorpayOrderId.startsWith('mock_');

  if (!isMock) {
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body)
      .digest('hex');
    if (expectedSignature !== razorpaySignature) {
      const err = new Error('Invalid payment signature');
      err.statusCode = 400;
      throw err;
    }
  }

  const payment = await Payment.findOneAndUpdate(
    { booking: bookingId, razorpayOrderId },
    {
      razorpayPaymentId,
      razorpaySignature,
      status: 'HELD',
    },
    { new: true }
  );

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const qrCodeToken = `RNT-${randomCode}-${bookingId.toString().slice(-4).toUpperCase()}`;

  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { status: 'CONFIRMED', qrCodeToken },
    { new: true }
  ).populate('listing', 'title images pricePerDay');

  if (booking) {
    await Listing.findByIdAndUpdate(booking.listing?._id || booking.listing, {
      status: 'RENTED',
      isPublished: false,
    });
    await settleBookingToWallet(booking, 'Razorpay Checkout');
  }

  return { payment, booking };
};

export async function settleBookingToWallet(booking, methodLabel = 'Razorpay') {
  const commissionRate = booking.durationType === 'month' ? 0.2 : 0.02;
  const commissionAmount = Math.round(booking.rentalFee * commissionRate);
  const hostNetAmount = Math.max(0, booking.rentalFee - commissionAmount);

  // Credit host's Rentlo Vault wallet (rentalFee minus 2% or 20% platform commission)
  await Promise.all([
    User.findByIdAndUpdate(booking.owner, {
      $inc: { walletBalance: hostNetAmount, totalEarned: hostNetAmount },
    }),
    Listing.findByIdAndUpdate(booking.listing?._id || booking.listing, {
      status: 'RENTED',
    }),
  ]);

  await WalletTransaction.create([
    {
      user: booking.owner,
      type: 'RENTAL_PAYOUT',
      direction: 'CREDIT',
      grossAmount: booking.rentalFee,
      commissionRate: commissionRate * 100,
      commissionAmount,
      netAmount: hostNetAmount,
      listing: booking.listing?._id || booking.listing,
      booking: booking._id,
      title: `Earned from ${booking.listing?.title || 'Rental'}`,
      methodLabel: `${commissionRate * 100}% platform fee deducted`,
      status: 'COMPLETED',
    },
    {
      user: booking.renter,
      type: 'RENTAL_PAYMENT',
      direction: 'DEBIT',
      grossAmount: booking.totalAmount,
      commissionRate: commissionRate * 100,
      commissionAmount,
      netAmount: booking.totalAmount,
      listing: booking.listing?._id || booking.listing,
      booking: booking._id,
      title: `Rented ${booking.listing?.title || 'Item'}`,
      methodLabel,
      status: 'COMPLETED',
    },
  ]);

  await createNotification({
    recipientId: booking.owner,
    type: 'BOOKING_PAID',
    title: 'New Rental Order Paid!',
    message: `Payment received for ${booking.listing?.title || 'your item'}. Share your Handover QR Pass to start the rental.`,
    link: '/rentals',
    metadata: { bookingId: booking._id, qrCodeToken: booking.qrCodeToken },
  });
}

export const payWithWallet = async (bookingId, renterId) => {
  const booking = await Booking.findById(bookingId).populate('listing', 'title images pricePerDay');
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }
  if (booking.renter.toString() !== renterId) {
    const err = new Error('Not authorized');
    err.statusCode = 403;
    throw err;
  }
  const renter = await User.findById(renterId);
  if (!renter || (renter.walletBalance || 0) < booking.totalAmount) {
    const err = new Error('Insufficient Rentlo Vault balance');
    err.statusCode = 400;
    throw err;
  }

  renter.walletBalance -= booking.totalAmount;
  await renter.save();

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const qrCodeToken = `RNT-${randomCode}-${bookingId.toString().slice(-4).toUpperCase()}`;

  booking.status = 'CONFIRMED';
  booking.qrCodeToken = qrCodeToken;
  await booking.save();

  await Listing.findByIdAndUpdate(booking.listing?._id || booking.listing, {
    status: 'RENTED',
    isPublished: false,
  });

  await Payment.create({
    booking: bookingId,
    renter: renterId,
    razorpayOrderId: `wallet_${Date.now()}`,
    razorpayPaymentId: `wpay_${Date.now()}`,
    amount: booking.totalAmount,
    currency: 'INR',
    status: 'HELD',
    breakdown: {
      rentAmount: booking.rentalFee,
      depositAmount: booking.securityDeposit,
      serviceFee: booking.serviceFee,
    },
  });

  await settleBookingToWallet(booking, 'Rentlo Vault');

  return { booking, walletBalance: renter.walletBalance };
};

export const handleWebhook = async (payload, signature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (webhookSecret) {
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    if (expectedSignature !== signature) {
      const err = new Error('Invalid webhook signature');
      err.statusCode = 400;
      throw err;
    }
  }

  const event = payload.event;

  if (event === 'payment.captured') {
    const razorpayOrderId = payload.payload?.payment?.entity?.order_id;
    const razorpayPaymentId = payload.payload?.payment?.entity?.id;
    if (razorpayOrderId) {
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId },
        { status: 'HELD', razorpayPaymentId },
        { new: true }
      );
      if (payment) {
        await Booking.findByIdAndUpdate(payment.booking, { status: 'CONFIRMED' });
      }
    }
  } else if (event === 'refund.processed') {
    const razorpayOrderId = payload.payload?.refund?.entity?.acquirer_data?.rrn;
    const razorpayPaymentId = payload.payload?.refund?.entity?.payment_id;
    if (razorpayPaymentId) {
      await Payment.findOneAndUpdate(
        { razorpayPaymentId },
        { status: 'REFUNDED' }
      );
    }
  }
};

import Notification from '../models/notification.model.js';
import User from '../models/user.model.js';

export async function createNotification({ io, recipientId, type, title, message, link = '/', metadata = {} }) {
  if (!recipientId) return null;
  try {
    const doc = await Notification.create({
      recipient: recipientId,
      type,
      title,
      message,
      link,
      metadata,
    });
    if (io) {
      io.to(`user:${recipientId.toString()}`).emit('notification', doc);
    }
    return doc;
  } catch (err) {
    console.warn('Notification create failed:', err.message);
    return null;
  }
}

export async function notifyNearbyUsersForListing({ io, listing, ownerId }) {
  if (!listing || !listing.isPublished) return;
  try {
    const coords = listing.location?.coordinates;
    const city = listing.location?.address?.city;
    let nearbyUsers = [];

    if (Array.isArray(coords) && coords.length === 2 && (coords[0] !== 0 || coords[1] !== 0)) {
      nearbyUsers = await User.find({
        _id: { $ne: ownerId },
        isActive: true,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: coords },
            $maxDistance: 15000, // 15 km nearby radius
          },
        },
      })
        .select('_id')
        .limit(40);
    } else if (city) {
      nearbyUsers = await User.find({
        _id: { $ne: ownerId },
        isActive: true,
        'address.city': new RegExp(`^${city}$`, 'i'),
      })
        .select('_id')
        .limit(40);
    }

    await Promise.all(
      nearbyUsers.map((u) =>
        createNotification({
          io,
          recipientId: u._id,
          type: 'NEARBY_ITEM',
          title: 'New item hosted nearby!',
          message: `${listing.title} is now available near you for ₹${listing.pricePerDay}/day.`,
          link: `/listings/${listing._id}`,
          metadata: { listingId: listing._id },
        })
      )
    );
  } catch (err) {
    console.warn('Nearby item notification skipped:', err.message);
  }
}

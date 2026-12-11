const Booking = require('../models/Booking');
const Listing = require('../models/Listing');

exports.create = async (req, res) => {
  const { listingId, startDate, endDate } = req.body;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(start) || isNaN(end) || end <= start)
    return res.status(400).json({ message: 'Please choose valid dates' });
  if (start < today)
    return res.status(400).json({ message: 'Start date cannot be in the past' });

  const listing = await Listing.findById(listingId);
  if (!listing || !listing.available)
    return res.status(404).json({ message: 'Listing not available' });
  if (String(listing.owner) === req.user.id)
    return res.status(400).json({ message: 'You cannot book your own listing' });

  const clash = await Booking.findOne({
    listing: listingId,
    status: { $in: ['pending', 'confirmed'] },
    startDate: { $lt: end },
    endDate: { $gt: start },
  });
  if (clash) return res.status(400).json({ message: 'These dates are already booked' });

  // price is always calculated on the server
  const days = Math.ceil((end - start) / 86400000);
  const booking = await Booking.create({
    listing: listingId,
    renter: req.user.id,
    startDate: start,
    endDate: end,
    totalPrice: days * listing.pricePerDay,
  });
  res.status(201).json(booking);
};

exports.myBookings = async (req, res) => {
  res.json(
    await Booking.find({ renter: req.user.id })
      .sort({ createdAt: -1 })
      .populate('listing', 'title images pricePerDay location')
  );
};

exports.ownerBookings = async (req, res) => {
  const mine = await Listing.find({ owner: req.user.id }).select('_id');
  const bookings = await Booking.find({ listing: { $in: mine.map((l) => l._id) } })
    .sort({ createdAt: -1 })
    .populate('listing', 'title images')
    .populate('renter', 'name email');
  res.json(bookings);
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('listing');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  const isOwner = booking.listing && String(booking.listing.owner) === req.user.id;
  const isRenter = String(booking.renter) === req.user.id;

  const allowed =
    (status === 'cancelled' && (isOwner || isRenter)) ||
    (['confirmed', 'completed'].includes(status) && isOwner);
  if (!allowed) return res.status(403).json({ message: 'Not allowed' });

  booking.status = status;
  await booking.save();
  res.json(booking);
};

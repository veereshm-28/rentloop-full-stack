const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const Image = require('../models/Image');

const FIELDS = ['title', 'description', 'category', 'pricePerDay', 'location', 'images', 'available'];

exports.create = async (req, res) => {
  const { title, pricePerDay } = req.body;
  if (!title || !(Number(pricePerDay) > 0))
    return res.status(400).json({ message: 'Title and a valid price are required' });
  const data = {};
  FIELDS.forEach((f) => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
  data.pricePerDay = Number(pricePerDay);
  if (data.images) data.images = [].concat(data.images).filter(Boolean);
  const listing = await Listing.create({ ...data, owner: req.user.id });
  res.status(201).json(listing);
};

exports.getAll = async (req, res) => {
  const { category, location, q, maxPrice, sort } = req.query;
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = { available: true };
  if (category) filter.category = category;
  if (location) filter.location = new RegExp(esc(location), 'i');
  if (q) {
    const rx = new RegExp(esc(q), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (maxPrice && Number(maxPrice) > 0) filter.pricePerDay = { $lte: Number(maxPrice) };
  const sorts = { new: { createdAt: -1 }, priceAsc: { pricePerDay: 1 }, priceDesc: { pricePerDay: -1 } };
  res.json(await Listing.find(filter).sort(sorts[sort] || sorts.new).populate('owner', 'name'));
};

exports.mine = async (req, res) => {
  res.json(await Listing.find({ owner: req.user.id }).sort({ createdAt: -1 }));
};

exports.getOne = async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('owner', 'name');
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
};

exports.update = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (String(listing.owner) !== req.user.id)
    return res.status(403).json({ message: 'Not your listing' });
  FIELDS.forEach((f) => { if (req.body[f] !== undefined) listing[f] = req.body[f]; });
  await listing.save();
  res.json(listing);
};

exports.remove = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (String(listing.owner) !== req.user.id)
    return res.status(403).json({ message: 'Not your listing' });
  const active = await Booking.countDocuments({
    listing: listing._id, status: { $in: ['pending', 'confirmed'] },
  });
  if (active > 0)
    return res.status(400).json({ message: 'Cannot delete: this listing has active bookings' });
  const ids = (listing.images || [])
    .map((u) => /^\/api\/images\/([a-f0-9]{24})$/.exec(u)?.[1])
    .filter(Boolean);
  if (ids.length) await Image.deleteMany({ _id: { $in: ids } });
  await listing.deleteOne();
  res.json({ message: 'Deleted' });
};

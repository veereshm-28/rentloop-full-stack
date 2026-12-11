const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Listing = require('../models/Listing');

const demo = [
  { title: 'Canon DSLR Camera', category: 'Electronics', pricePerDay: 800, location: 'Bangalore',
    description: 'Canon 200D with 18-55mm lens, battery and bag included.', image: 250 },
  { title: 'Mountain Bike', category: 'Bikes', pricePerDay: 400, location: 'Anekal',
    description: '21-speed mountain bike, helmet included.', image: 146 },
  { title: 'Power Drill Set', category: 'Tools', pricePerDay: 250, location: 'Hosur',
    description: 'Cordless drill with 40 bits.', image: 180 },
  { title: 'Gaming Laptop', category: 'Electronics', pricePerDay: 1200, location: 'Whitefield, Bangalore',
    description: 'RTX graphics laptop, great for editing and gaming. Charger included.', image: 1 },
  { title: '4-Person Camping Tent', category: 'Camping', pricePerDay: 500, location: 'Bangalore',
    description: 'Waterproof tent, easy to set up. Includes rain cover and pegs.', image: 20 },
  { title: 'Acoustic Guitar', category: 'Music', pricePerDay: 300, location: 'Koramangala, Bangalore',
    description: 'Full-size acoustic guitar with bag, strap and spare strings.', image: 119 },
  { title: 'Road Bike', category: 'Bikes', pricePerDay: 600, location: 'Indiranagar, Bangalore',
    description: 'Lightweight road bike, 54cm frame. Helmet and lights included.', image: 160 },
  { title: 'HD Projector', category: 'Electronics', pricePerDay: 900, location: 'HSR Layout, Bangalore',
    description: 'Full HD projector with HDMI cable and a 100-inch screen.', image: 3 },
  { title: 'Folding Study Table', category: 'Furniture', pricePerDay: 150, location: 'Electronic City',
    description: 'Sturdy foldable table, perfect for events or temporary work.', image: 201 },
];

module.exports = async () => {
  const hash = await bcrypt.hash('password123', 10);

  const owner = await User.findOneAndUpdate(
    { email: 'owner@rentloop.com' },
    { $setOnInsert: { name: 'Ravi (Demo Owner)', email: 'owner@rentloop.com', password: hash, role: 'owner' } },
    { upsert: true, new: true }
  );
  await User.findOneAndUpdate(
    { email: 'renter@rentloop.com' },
    { $setOnInsert: { name: 'Anita (Demo Renter)', email: 'renter@rentloop.com', password: hash, role: 'renter' } },
    { upsert: true }
  );

  let added = 0;
  for (const { image, ...d } of demo) {
    const exists = await Listing.findOne({ owner: owner._id, title: d.title });
    if (!exists) {
      await Listing.create({ ...d, owner: owner._id, images: [`https://picsum.photos/id/${image}/600/400`] });
      added++;
    }
  }
  if (added) console.log(`Demo data: ${added} listing(s) added (owner@rentloop.com / password123)`);
};

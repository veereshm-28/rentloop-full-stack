const Image = require('../models/Image');

// Check the real file type from its first bytes (do not trust the filename)
const sniff = (b) => {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.slice(0, 4).toString('ascii') === 'RIFF' && b.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (b.slice(0, 3).toString('ascii') === 'GIF') return 'image/gif';
  return null;
};

exports.upload = async (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ message: 'Please choose at least one image' });

  const types = files.map((f) => sniff(f.buffer));
  if (types.some((t) => !t))
    return res.status(400).json({ message: 'Only JPG, PNG, WEBP or GIF images are allowed' });

  const urls = [];
  for (let i = 0; i < files.length; i++) {
    const img = await Image.create({ data: files[i].buffer, contentType: types[i], owner: req.user.id });
    urls.push(`/api/images/${img._id}`);
  }
  res.status(201).json({ urls });
};

exports.getImage = async (req, res) => {
  const img = await Image.findById(req.params.id);
  if (!img) return res.status(404).json({ message: 'Image not found' });
  res.set({
    'Content-Type': img.contentType,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.send(img.data);
};

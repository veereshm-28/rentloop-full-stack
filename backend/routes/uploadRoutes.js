const router = require('express').Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const c = require('../controllers/uploadController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});

router.post('/uploads', auth, role('owner', 'admin'), upload.array('images', 5), c.upload);
router.get('/images/:id', c.getImage);

module.exports = router;

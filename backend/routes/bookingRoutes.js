const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const c = require('../controllers/bookingController');

router.post('/', auth, c.create);
router.get('/mine', auth, c.myBookings);
router.get('/owner', auth, role('owner', 'admin'), c.ownerBookings);
router.patch('/:id/status', auth, c.updateStatus);

module.exports = router;

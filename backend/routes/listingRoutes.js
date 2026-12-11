const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const c = require('../controllers/listingController');

router.get('/', c.getAll);
router.get('/mine/all', auth, role('owner', 'admin'), c.mine); // must be before '/:id'
router.get('/:id', c.getOne);
router.post('/', auth, role('owner', 'admin'), c.create);
router.put('/:id', auth, role('owner', 'admin'), c.update);
router.delete('/:id', auth, role('owner', 'admin'), c.remove);

module.exports = router;

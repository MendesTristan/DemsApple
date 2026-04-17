const router = require('express').Router();
const { checkout, portal, cancel } = require('../controllers/subscriptionController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.post('/checkout', checkout);
router.post('/portal', portal);
router.delete('/', cancel);

module.exports = router;

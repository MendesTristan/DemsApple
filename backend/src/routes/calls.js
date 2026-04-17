const router = require('express').Router();
const { initiateCall, updateCallStatus, callHistory } = require('../controllers/callController');
const { requireAuth } = require('../middleware/auth');
const { requirePlan } = require('../middleware/subscription');

router.use(requireAuth);

// Audio calls: AUDIO plan minimum
// Video calls: VIDEO plan minimum (checked per request via callType)
router.post('/initiate', requirePlan('AUDIO'), initiateCall);
router.patch('/:id/status', updateCallStatus);
router.get('/history', callHistory);

module.exports = router;

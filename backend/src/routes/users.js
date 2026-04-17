const router = require('express').Router();
const { searchUsers, getUser, updateMe } = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/search', searchUsers);
router.get('/:id', getUser);
router.patch('/me', updateMe);

module.exports = router;

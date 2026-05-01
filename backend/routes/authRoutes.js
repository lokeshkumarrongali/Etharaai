const express = require('express');
const router = express.Router();
const { syncUser, getAllUsers } = require('../controllers/authController');
const { verifyFirebaseToken } = require('../middleware/authMiddleware');

router.post('/sync-user', verifyFirebaseToken, syncUser);
router.get('/users', verifyFirebaseToken, getAllUsers);

module.exports = router;

const express = require('express');
const {
  register,
  login,
  getMe,
  updateMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', validateRequest(validateRegister), register);
router.post('/login', validateRequest(validateLogin), login);
router.get('/me', protect, getMe);
router.put('/me', protect, validateRequest(validateUpdateProfile), updateMe);

module.exports = router;

const router = require('express').Router();
const { register, login, getMe } = require('../controllers/authController');
const { auth } = require('../middleware/auth');


// Public routes
router.post('/register', register);
router.post('/login', login);



module.exports = router;

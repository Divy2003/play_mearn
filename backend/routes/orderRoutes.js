const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment } = require('../controllers/paymentController');

// Create a new order
router.post('/', createOrder);

// Verify payment signature
router.post('/verify', verifyPayment);

module.exports = router;

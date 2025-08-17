const crypto = require('crypto');
const Razorpay = require('razorpay');
const dotenv = require('dotenv');
const { sendPaymentConfirmationEmail } = require('../utils/emailService');
const { sendPaymentSMS } = require('../utils/smsService');
dotenv.config();

// Initialize Razorpay with environment variables
let razorpay;

try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
} catch (error) {
  console.error('Failed to initialize Razorpay:', error.message);
  console.error('Make sure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set in your .env file');
  process.exit(1);
}

// @desc    Create a new order
// @route   POST /api/orders/create-order
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, book } = req.body;
    
    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    
    res.status(201).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      },
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// @desc    Verify payment signature
// @route   POST /api/orders/verify-payment
// @access  Private
exports.verifyPayment = async (req, res) => {
  try {
    const { order_id, payment_id, signature, amount } = req.body;
    
    // Verify the payment signature
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(order_id + '|' + payment_id);
    const generatedSignature = hmac.digest('hex');
    
    const isValid = generatedSignature === signature;
    
    if (isValid) {
      // Here you would typically save the payment details to your database
      // For example: await savePaymentDetails(order_id, payment_id, signature);
      
      // Get user details from request (you'll need to implement this based on your auth system)
      const user = req.user; // Assuming user is attached to request by auth middleware
      const amount = req.body.amount; // Amount in paise
      
      try {
        // Send email notification
        await sendPaymentConfirmationEmail(
          user.email,
          user.name,
          {
            amount: (amount / 100).toFixed(2), // Convert to rupees
            transactionId: payment_id
          }
        );
        
        // Send SMS notification
        await sendPaymentSMS(
          user.phone, // User's phone number
          (amount / 100).toFixed(2), // Convert to rupees
          payment_id
        );
        
        res.json({ 
          success: true, 
          message: 'Payment verified and notifications sent successfully',
          paymentId: payment_id
        });
      } catch (notificationError) {
        console.error('Error sending notifications:', notificationError);
        // Still return success but indicate notification failure
        res.json({ 
          success: true, 
          message: 'Payment verified but there was an error sending notifications',
          paymentId: payment_id,
          notificationError: notificationError.message
        });
      }
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Invalid payment signature' 
      });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message
    });
  }
};

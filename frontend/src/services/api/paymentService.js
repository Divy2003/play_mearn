import api from './config';
const paymentService = {
// Create a new order
createOrder: async (amount, bookTitle) => {
  try {
    const response = await api.post('/orders', {
      amount,
      receipt: `order_${Math.random().toString(36).substring(7)}`,
      book: bookTitle
    });
    return response.data;
  } catch (error) {
    console.error('Error in createOrder:', error);
    throw error.response?.data?.message || 'Failed to create order';
  }
},

// Verify payment
verifyPayment: async (paymentData) => {
  try {
    const response = await api.post('/orders/verify', paymentData);
    return response.data;
  } catch (error) {
    console.error('Error in verifyPayment:', error);
    throw error.response?.data?.message || 'Payment verification failed';
  }
},

// Get payment details
getPaymentDetails: async (paymentId) => {
  try {
    const response = await api.get(`/payment/${paymentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch payment details';
  }
},
};

export default paymentService;

const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const sendPaymentSMS = async (mobile, amount, transactionId) => {
  try {
    if (!process.env.MSG91_PAYMENT_FLOW_ID || !process.env.MSG91_SENDER_ID) {
      throw new Error('MSG91 configuration is missing. Please check your environment variables.');
    }

    const response = await axios.get('https://control.msg91.com/api/v5/flow/', {
      params: {
        flow_id: process.env.MSG91_PAYMENT_FLOW_ID, // Your MSG91 flow ID for payments
        sender: process.env.MSG91_SENDER_ID, // Your 6-digit sender ID
        mobiles: `91${mobile}`, // Add country code (91 for India)
        var1: amount.toString(), // Payment amount
        var2: transactionId, // Transaction ID
        var3: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }) // Formatted date
      },
      headers: {
        'authkey': process.env.MSG91_AUTH_KEY,
        'Content-Type': 'application/JSON'
      }
    });

    return { success: true, messageId: response.data.request_id };
  } catch (error) {
    console.error('Error sending SMS:', error.response?.data || error.message);
    return { success: false, error: error.response?.data?.message || error.message };
  }
};

module.exports = {
  sendPaymentSMS
};

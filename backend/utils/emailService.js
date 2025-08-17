const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

/**
 * Base function to send emails using MSG91
 * @private
 */
const sendEmail = async (to, toName, templateId, templateVars) => {
  try {
    const response = await axios.post(
      'https://control.msg91.com/api/v5/email/send',
      {
        to: [{
          email: to,
          name: toName
        }],
        from: {
          email: 'no-reply@lslctj.mailer91.com',
          name: 'Your App Name'
        },
        domain: 'lslctj.mailer91.com',
        mail_type_id: 1, // 1 for Transactional
        template_id: templateId,
        variables: {
          company_name: 'Your App Name',
          ...templateVars
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'authkey': process.env.MSG91_AUTH_KEY
        }
      }
    );

    return { success: true, messageId: response.data.id };
  } catch (error) {
    console.error('Error sending email:', error.response?.data || error.message);
    return { 
      success: false, 
      error: error.response?.data?.message || error.message 
    };
  }
};

/**
 * Send OTP email
 * @param {string} to - Recipient email
 * @param {string} userName - Recipient name
 * @param {string} otp - The OTP code
 * @param {string} expiry - OTP expiry time (e.g., '10 minutes')
 */
const sendOtpEmail = async (to, userName, otp, expiry = '10 minutes') => {
  return sendEmail(
    to,
    userName,
    process.env.MSG91_OTP_TEMPLATE,
    {
      user_name: userName,
      otp,
      expiry
    }
  );
};

/**
 * Send payment confirmation email
 * @param {string} to - Recipient email
 * @param {string} userName - Recipient name
 * @param {Object} paymentData - Payment details
 * @param {string} paymentData.amount - Payment amount
 * @param {string} paymentData.transactionId - Transaction ID
 * @param {string} [paymentData.date] - Transaction date (defaults to current date)
 */
const sendPaymentConfirmationEmail = async (to, userName, paymentData) => {
  return sendEmail(
    to,
    userName,
    process.env.MSG91_PAYMENT_TEMPLATE,
    {
      user_name: userName,
      amount: paymentData.amount,
      transaction_id: paymentData.transactionId,
      date: paymentData.date || new Date().toLocaleString()
    }
  );
};

/**
 * Send welcome email
 * @param {string} to - Recipient email
 * @param {string} userName - Recipient name
 */
const sendWelcomeEmail = async (to, userName) => {
  return sendEmail(
    to,
    userName,
    process.env.MSG91_WELCOME_TEMPLATE || 'welcome_email',
    {
      user_name: userName,
      welcome_message: 'Thank you for joining us!',
      // Add any other welcome-specific variables
    }
  );
};

module.exports = {
  sendOtpEmail,
  sendPaymentConfirmationEmail,
  sendWelcomeEmail
};

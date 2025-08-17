import { createOrder, verifyPayment } from '../redux/slices/paymentSlice';
import { store } from '../redux/store';

export const initiatePayment = (amount, bookTitle, navigate) => {
  // Dispatch the createOrder action
  return store.dispatch(createOrder({ amount, bookTitle }))
    .unwrap()
    .then(({ order, key }) => {
      // Initialize Razorpay
      const paymentObject = new window.Razorpay({
        key: key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount.toString(),
        currency: order.currency,
        name: 'Your Book Store',
        description: `Payment for ${bookTitle}`,
        order_id: order.id,
        handler: function (response) {
          // Verify payment when Razorpay payment is successful
          store.dispatch(verifyPayment({
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature
          }))
            .unwrap()
            .then(() => {
              // Navigate to success page on successful verification
              navigate(`/payment/success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}`);
            })
            .catch(error => {
              console.error('Payment verification failed:', error);
              alert('Payment verification failed. Please contact support.');
            });
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
          contact: '+919999999999'
        },
        theme: {
          color: '#4a90e2'
        }
      });

      // Open Razorpay payment modal
      paymentObject.open();

      // Handle payment failure
      paymentObject.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        alert(`Payment failed: ${response.error.description}`);
      });
    })
    .catch(error => {
      console.error('Error creating order:', error);
      alert(error || 'Failed to create order. Please try again.');
    });
};

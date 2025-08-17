import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const paymentId = searchParams.get('payment_id');
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    // You can make an API call here to verify the payment
    // and update your database
    console.log('Payment successful:', { paymentId, orderId });
  }, [paymentId, orderId]);

  return (
    <div className="payment-success">
      <h2>🎉 Payment Successful!</h2>
      <p>Thank you for your purchase.</p>
      <div className="payment-details">
        <p><strong>Order ID:</strong> {orderId}</p>
        <p><strong>Payment ID:</strong> {paymentId}</p>
      </div>
      <button 
        onClick={() => navigate('/')}
        className="back-to-home"
      >
        Back to Home
      </button>
    </div>
  );
};

export default PaymentSuccess;

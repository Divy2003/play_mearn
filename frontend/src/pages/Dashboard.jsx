// src/pages/Dashboard.jsx
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import bookCards from '../data/cardData';
import { initiatePayment } from '../utils/razorpay';
import { resetPaymentState } from '../redux/slices/paymentSlice';
import { useEffect } from 'react';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { email } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const { paymentStatus, error } = useSelector((state) => state.payment);
  
  useEffect(() => {
    // Reset payment state when component mounts
    dispatch(resetPaymentState());
  }, [dispatch]);

  const handleBuy = (bookId) => {
    const book = bookCards.find(b => b.id === bookId);
    if (!book) return;
    
    initiatePayment(book.price, book.title, navigate);
  };

  // Show loading state if needed
  if (paymentStatus === 'pending') {
    return <div>Processing your order...</div>;
  }

  // Show error if payment failed
  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Book Store</h1>
        <div className="user-info">
          <span>Welcome, {email || 'User'}!</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>
      
      <div className="dashboard-content">
        <h2>Featured Books</h2>
        <div className="book-cards">
          {bookCards.map((book) => (
            <div key={book.id} className="book-card">
              <img src={book.image} alt={book.title} className="book-image" />
              <div className="book-details">
                <h3>{book.title}</h3>
                <p className="author">by {book.author}</p>
                <p className="description">{book.description}</p>
                <div className="book-footer">
                  <span className="price">₹{book.price.toFixed(2)}</span>
                  <button 
                    onClick={() => handleBuy(book.id)} 
                    className="buy-btn"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
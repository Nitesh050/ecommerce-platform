import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Payment.css';

// Shown in place of pages that need an account. Login returns here afterwards.
const LoginPrompt = ({ message }) => {
  const { pathname } = useLocation();

  return (
    <div className="payment-empty">
      <h2>Please log in</h2>
      <p>{message}</p>
      <Link to="/login" state={{ from: pathname }} className="payment-back-link">Log in</Link>
    </div>
  );
};

export default LoginPrompt;

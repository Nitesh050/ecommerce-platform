import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Payment.css';
import { API_BASE } from '../config';
import DeliveryForm from '../components/DeliveryForm';
import LoginPrompt from '../components/LoginPrompt';
import OrderItems from '../components/OrderItems';
import { formatPrice } from '../utils/currency';

const PaymentPage = ({ cart, isCartUpdating, getTotalPrice, token, onOrderPlaced, onSessionExpired }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const placeOrder = async (delivery) => {
    setIsSubmitting(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ delivery })
      });
      const data = await response.json();

      if (response.status === 401) {
        onSessionExpired();
      } else if (!response.ok) {
        setError(data.error || 'Could not place your order. Please try again.');
      } else {
        navigate(`/orders/${data.id}`, { replace: true, state: { justPlaced: true } });
        onOrderPlaced();
      }
    } catch (err) {
      setError('Could not confirm your order. Check Order History before trying again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="payment-page">
        {isCartUpdating ? (
          <p role="status">Loading your cart...</p>
        ) : (
          <div className="payment-empty">
            <h2>Your cart is empty</h2>
            <p>Add a few products before heading to payment.</p>
            <Link to="/" className="payment-back-link">Back to shopping</Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="payment-page">
      <h1>Checkout</h1>

      <div className="payment-layout">
        <div className="order-summary">
          <h2>Order Summary</h2>
          <OrderItems items={cart} total={getTotalPrice()} />
        </div>

        {token ? (
          <div className="payment-panel">
            <h2>Delivery</h2>
            <p className="payment-panel-note">
              Online payment is coming soon. Your order will be saved as pending, and you won't be charged now.
            </p>
            <DeliveryForm
              onSubmit={placeOrder}
              isSubmitting={isSubmitting || isCartUpdating}
              error={error}
              submitLabel={`Place order · ${formatPrice(getTotalPrice())}`}
            />
            <Link to="/" className="payment-back-link">Back to shopping</Link>
          </div>
        ) : (
          <LoginPrompt message="Log in to place your order. Your cart will be kept." />
        )}
      </div>
    </div>
  );
};

export default PaymentPage;

import React from 'react';
import { Link } from 'react-router-dom';
import LoginPrompt from '../components/LoginPrompt';
import { useAccountData } from '../hooks/useAccountData';
import { formatPrice } from '../utils/currency';
import { formatDate } from '../utils/date';
import '../styles/Payment.css';
import '../styles/Orders.css';

const OrdersPage = ({ token, onSessionExpired }) => {
  const { data: orders, error, reload } = useAccountData('/orders', token, onSessionExpired);

  const renderContent = () => {
    if (!token) return <LoginPrompt message="Log in to see your orders." />;

    if (error) {
      return (
        <div className="payment-empty" role="alert">
          <p>{error}</p>
          <button onClick={reload}>Try again</button>
        </div>
      );
    }

    if (!orders) return <p role="status">Loading your orders...</p>;

    if (orders.length === 0) {
      return (
        <div className="payment-empty">
          <h2>No orders yet</h2>
          <p>Your orders will appear here.</p>
          <Link to="/" className="payment-back-link">Start shopping</Link>
        </div>
      );
    }

    return (
      <ul className="orders-list">
        {orders.map((order) => (
          <li key={order.id}>
            <Link to={`/orders/${order.id}`} className="orders-row">
              <span>
                <strong>Order #{order.id}</strong>
                <span className="orders-meta">
                  {formatDate(order.created_at)} · {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                </span>
              </span>
              <span className={`order-status order-status--${order.status}`}>{order.status}</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <main className="payment-page">
      <h1>Order History</h1>
      {renderContent()}
    </main>
  );
};

export default OrdersPage;

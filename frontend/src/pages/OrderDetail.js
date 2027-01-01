import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import LoginPrompt from '../components/LoginPrompt';
import OrderItems from '../components/OrderItems';
import { useAccountData } from '../hooks/useAccountData';
import { formatDate } from '../utils/date';
import '../styles/Payment.css';
import '../styles/Orders.css';

const OrderDetailPage = ({ token, onSessionExpired }) => {
  const { id } = useParams();
  const justPlaced = useLocation().state?.justPlaced;
  const { data: order, error, reload } = useAccountData(
    `/orders/${encodeURIComponent(id)}`,
    token,
    onSessionExpired
  );

  const renderContent = () => {
    if (!token) return <LoginPrompt message="Log in to see this order." />;

    if (error) {
      return (
        <div className="payment-empty" role="alert">
          <p>{error}</p>
          <button onClick={reload}>Try again</button>
        </div>
      );
    }

    if (!order) return <p role="status">Loading your order...</p>;

    return (
      <>
        {justPlaced && (
          <p className="order-placed" role="status">
            Thank you! Your order has been placed. Online payment is coming soon, so you have not been charged.
          </p>
        )}
        <div className="payment-layout">
          <div className="order-summary">
            <h2>Items</h2>
            <OrderItems items={order.items} total={order.total_amount} />
          </div>
          <div className="payment-panel">
            <h2>Details</h2>
            <p>Placed on {formatDate(order.created_at)}</p>
            <p>
              Status: <span className={`order-status order-status--${order.status}`}>{order.status}</span>
            </p>
            <h3>Delivery address</h3>
            <address className="order-address">
              {order.delivery_name}<br />
              {order.delivery_address}<br />
              {order.delivery_city}, {order.delivery_state} {order.delivery_pincode}<br />
              Phone: {order.delivery_phone}
            </address>
          </div>
        </div>
      </>
    );
  };

  return (
    <main className="payment-page">
      <h1>Order #{id}</h1>
      {renderContent()}
      <Link to="/orders" className="payment-back-link">All orders</Link>
    </main>
  );
};

export default OrderDetailPage;

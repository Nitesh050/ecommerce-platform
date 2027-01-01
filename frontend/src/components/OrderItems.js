import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/currency';

const OrderItems = ({ items, total }) => (
  <>
    {items.map((item) => (
      <div key={item.id} className="order-summary-item">
        <img src={item.image || '/images/placeholder.svg'} alt={item.name} />
        <div className="order-summary-details">
          <h3><Link to={`/products/${item.id}`}>{item.name}</Link></h3>
          <p>{formatPrice(item.price)} x {item.quantity}</p>
        </div>
        <span className="order-summary-subtotal">{formatPrice(item.price * item.quantity)}</span>
      </div>
    ))}
    <div className="order-summary-total">
      <span>Total Amount</span>
      <span>{formatPrice(total)}</span>
    </div>
  </>
);

export default OrderItems;

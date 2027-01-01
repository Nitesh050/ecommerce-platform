import React, { useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton';
import { useAccountData } from '../../hooks/useAccountData';
import { formatPrice } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import LoadState from './LoadState';
import Pager from './Pager';

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = ({ token, onSessionExpired, send, isSaving }) => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, reload } = useAccountData(
    `/admin/orders?page=${page}${status ? `&status=${status}` : ''}`,
    token,
    onSessionExpired
  );

  // Reloads after a failure too, because the order may have changed meanwhile.
  const changeStatus = async (order, newStatus) => {
    await send('PATCH', `/admin/orders/${order.id}`, { status: newStatus });
    reload();
  };

  return (
    <section>
      <label className="admin-filter">
        Show{' '}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">all orders</option>
          {STATUSES.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      {!data ? (
        <LoadState error={error} reload={reload} />
      ) : (
        <>
          {data.orders.length === 0 && <p>No orders to show.</p>}
          {data.orders.map((order) => (
            <article key={order.id} className="admin-card">
              <header>
                <h2>Order #{order.id}</h2>
                <span className={`order-status order-status--${order.status}`}>{order.status}</span>
                <span className="orders-meta">{formatDate(order.created_at)}</span>
                <strong>{formatPrice(order.total_amount)}</strong>
              </header>
              <ul>
                {order.items.map((item) => (
                  <li key={item.id}>{item.name} x {item.quantity}</li>
                ))}
              </ul>
              <address className="order-address">
                {order.delivery_name}, {order.delivery_address}, {order.delivery_city},{' '}
                {order.delivery_state} {order.delivery_pincode}<br />
                Phone: {order.delivery_phone} · Account: {order.customer_email}
              </address>
              <div className="admin-actions">
                {order.next_statuses.map((next) =>
                  next === 'cancelled' ? (
                    <ConfirmButton
                      key={next}
                      label="Cancel order"
                      question={
                        order.status === 'paid'
                          ? 'Cancel and return items to stock? This does not refund the customer.'
                          : 'Cancel and return items to stock?'
                      }
                      onConfirm={() => changeStatus(order, next)}
                      disabled={isSaving}
                    />
                  ) : (
                    <button key={next} onClick={() => changeStatus(order, next)} disabled={isSaving}>
                      Mark as {next}
                    </button>
                  )
                )}
              </div>
            </article>
          ))}
          <Pager page={page} hasMore={data.has_more} onChange={setPage} />
        </>
      )}
    </section>
  );
};

export default AdminOrders;

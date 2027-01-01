import React, { useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import LoginPrompt from '../../components/LoginPrompt';
import { sendRequest } from '../../utils/api';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminReviews from './AdminReviews';
import '../../styles/Payment.css';
import '../../styles/Orders.css';
import '../../styles/Admin.css';

// Hides the page from non-admins. The server checks every admin request too.
const AdminPage = ({ token, user, onSessionExpired }) => {
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Returns true if the change was saved.
  const send = async (method, path, body) => {
    setIsSaving(true);
    setError('');
    const result = await sendRequest(method, path, token, body);
    setIsSaving(false);
    if (result.status === 401) onSessionExpired();
    else if (!result.ok) setError(result.error);
    return result.ok;
  };

  const renderContent = () => {
    if (!token) return <LoginPrompt message="Log in with an admin account." />;
    if (!user?.role) return <p role="status">Checking your access...</p>;
    if (user.role !== 'admin') return <p>You don't have access to this page.</p>;

    const pageProps = { token, onSessionExpired, send, isSaving };
    return (
      <>
        <nav className="collection-links" aria-label="Admin">
          {[['/admin', 'Orders'], ['/admin/products', 'Products'], ['/admin/reviews', 'Reviews']].map(
            ([path, label]) => (
              <NavLink
                key={path}
                to={path}
                end
                onClick={() => setError('')}
                className={({ isActive }) => `collection-link ${isActive ? 'active' : ''}`}
              >
                {label}
              </NavLink>
            )
          )}
        </nav>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <Routes>
          <Route index element={<AdminOrders {...pageProps} />} />
          <Route path="products" element={<AdminProducts {...pageProps} />} />
          <Route path="reviews" element={<AdminReviews {...pageProps} />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </>
    );
  };

  return (
    <main className="payment-page admin-page">
      <h1>Admin</h1>
      {renderContent()}
    </main>
  );
};

export default AdminPage;

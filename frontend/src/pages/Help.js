import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Info.css';

const HelpPage = () => (
  <main className="info-page">
    <h1>Help &amp; Support</h1>

    <h2>How do I place an order?</h2>
    <p>
      Add products to your cart, open the cart and choose Proceed to Payment. You need an account to
      order, but you can fill your cart before you log in.
    </p>

    <h2>How do I pay?</h2>
    <p>Online payment is coming soon. Until then, orders are saved as pending and you are not charged.</p>

    <h2>Where do you deliver?</h2>
    <p>We deliver to addresses in India.</p>

    <h2>Where can I see my orders?</h2>
    <p>Open <Link to="/orders">Order History</Link> to see each order and its status.</p>

    <h2>How do I review a product?</h2>
    <p>Open the product from your order. You can review each product you have ordered once.</p>

    <h2>Contact us</h2>
    <p>
      Email <a href="mailto:info@senture.com">info@senture.com</a> or call (555) 123-4567.
    </p>
  </main>
);

export default HelpPage;

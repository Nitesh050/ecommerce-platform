import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Info.css';

const NotFoundPage = () => (
  <main className="info-page">
    <h1>Page not found</h1>
    <p><Link to="/">Back to shopping</Link></p>
  </main>
);

export default NotFoundPage;

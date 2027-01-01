import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Info.css';

const AboutPage = () => (
  <main className="info-page">
    <h1>About Senture</h1>
    <p>
      Discover luxury fragrances that tell your story. Our curated collection brings you the finest
      perfumes from around the world.
    </p>
    <p>
      Not sure where to start? <Link to="/collections">Browse our collections</Link> by scent, from
      light florals to warm spices.
    </p>
  </main>
);

export default AboutPage;

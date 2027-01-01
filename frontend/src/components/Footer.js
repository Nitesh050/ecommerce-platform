import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';
import { SOCIAL_LINKS } from '../config';

const Footer = () => {
  const socialLinks = SOCIAL_LINKS.filter(({ url }) => url);

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>About Senture</h3>
          <p>Discover luxury fragrances that tell your story. Our curated collection brings you the finest perfumes from around the world.</p>
        </div>
        <div className="footer-section">
          <h3>Quick Links</h3>
          <p><Link to="/">Home</Link></p>
          <p><Link to="/collections">Shop</Link></p>
          <p><Link to="/about">About Us</Link></p>
          <p><Link to="/help">Contact</Link></p>
        </div>
        <div className="footer-section">
          <h3>Contact Us</h3>
          <p>Email: <a href="mailto:info@senture.com">info@senture.com</a></p>
          <p>Phone: (555) 123-4567</p>
          {socialLinks.length > 0 && (
            <div className="social-links">
              {socialLinks.map(({ name, icon, url }) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}>
                  <span aria-hidden="true">{icon}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Senture Perfumes. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

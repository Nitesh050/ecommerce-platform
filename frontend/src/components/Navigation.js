import React from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/Navigation.css';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/new-arrivals', label: 'New Arrivals', icon: '✨' },
  { path: '/collections', label: 'Collections', icon: '🎁' },
  { path: '/best-sellers', label: 'Best Sellers', icon: '⭐' },
  { path: '/gift-sets', label: 'Gift Sets', icon: '🎀' },
  { path: '/about', label: 'About Us', icon: 'ℹ️' }
];

const Navigation = () => (
  <nav className="sliding-nav" aria-label="Main">
    <div className="nav-container">
      {NAV_ITEMS.map(({ path, label, icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          aria-label={label}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon" aria-hidden="true">{icon}</span>
          <span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </div>
  </nav>
);

export default Navigation;

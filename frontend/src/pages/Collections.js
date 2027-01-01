import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { FRAGRANCE_CATEGORIES } from '../categories';

const linkClass = ({ isActive }) => `collection-link ${isActive ? 'active' : ''}`;

const CollectionsPage = ({ onAddToCart }) => {
  const { category } = useParams();

  return (
    <main>
      <h1 className="listing-title">Collections</h1>
      <nav className="collection-links" aria-label="Collections">
        <NavLink to="/collections" end className={linkClass}>All</NavLink>
        {FRAGRANCE_CATEGORIES.map(({ id, label }) => (
          <NavLink key={id} to={`/collections/${id}`} className={linkClass}>{label}</NavLink>
        ))}
      </nav>
      <ProductList
        key={category}
        category={category}
        emptyMessage="No products in this collection yet."
        onAddToCart={onAddToCart}
      />
    </main>
  );
};

export default CollectionsPage;

import React from 'react';
import ProductList from '../components/ProductList';

// New Arrivals, Best Sellers and Gift Sets: one heading and a filtered list.
const ProductListPage = ({ title, ...listProps }) => (
  <main>
    <h1 className="listing-title">{title}</h1>
    <ProductList {...listProps} />
  </main>
);

export default ProductListPage;

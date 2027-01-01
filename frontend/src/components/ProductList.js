import React from 'react';
import ProductCard from './ProductCard';
import { useProducts } from '../hooks/useProducts';

const ProductList = ({ search, category, sort, emptyMessage, onAddToCart }) => {
  const { products, status, reload } = useProducts({ search, category, sort });

  if (status === 'loading') {
    return <div className="product-status" role="status">Loading products...</div>;
  }

  if (status === 'error') {
    return (
      <div className="product-status" role="alert">
        <p>We couldn't load the products.</p>
        <button onClick={reload}>Try again</button>
      </div>
    );
  }

  if (products.length === 0) {
    return <div className="product-status" role="status">{emptyMessage}</div>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
};

export default ProductList;

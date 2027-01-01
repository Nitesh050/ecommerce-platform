import React from 'react';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';

const HomePage = ({ onAddToCart }) => {
  const { products, status, reload } = useProducts();

  if (status === 'loading') {
    return <main className="product-status" role="status">Loading products...</main>;
  }

  if (status === 'error') {
    return (
      <main className="product-status" role="alert">
        <p>We couldn't load the products.</p>
        <button onClick={reload}>Try again</button>
      </main>
    );
  }

  if (products.length === 0) {
    return <main className="product-status">No products available yet.</main>;
  }

  return (
    <main className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </main>
  );
};

export default HomePage;

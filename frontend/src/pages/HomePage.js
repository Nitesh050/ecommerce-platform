import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';

const HomePage = ({ onAddToCart }) => {
  // Kept in the URL, so a search survives a refresh and the back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get('q') || '';
  const { products, status, reload } = useProducts(searchText.trim());

  const handleSearch = (e) => {
    const { value } = e.target;
    setSearchParams(value ? { q: value } : {}, { replace: true });
  };

  const renderProducts = () => {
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
      return (
        <div className="product-status" role="status">
          {searchText ? 'No products match your search.' : 'No products available yet.'}
        </div>
      );
    }

    return (
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>
    );
  };

  return (
    <main>
      <div className="product-search">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search by name or scent, e.g. vanilla"
          value={searchText}
          onChange={handleSearch}
        />
      </div>
      {renderProducts()}
    </main>
  );
};

export default HomePage;

import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductList from '../components/ProductList';

const HomePage = ({ onAddToCart }) => {
  // Kept in the URL, so a search survives a refresh and the back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get('q') || '';

  const handleSearch = (e) => {
    const { value } = e.target;
    setSearchParams(value ? { q: value } : {}, { replace: true });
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
      <ProductList
        search={searchText.trim()}
        emptyMessage={searchText ? 'No products match your search.' : 'No products available yet.'}
        onAddToCart={onAddToCart}
      />
    </main>
  );
};

export default HomePage;

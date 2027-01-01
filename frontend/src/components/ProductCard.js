import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/ProductCard.css';
import { formatPrice } from '../utils/currency';
import StarRating from './StarRating';

const ProductCard = ({ product, onAddToCart }) => {
  const { id, name, price, description, image } = product;
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <div className="product-card">
      <div className="product-image">
        <Link to={`/products/${id}`} aria-hidden="true" tabIndex={-1}>
          <img src={image || '/images/placeholder.svg'} alt="" />
        </Link>
      </div>
      <div className="product-details">
        <h2><Link to={`/products/${id}`}>{name}</Link></h2>
        {product.review_count > 0 && (
          <StarRating rating={product.average_rating} count={product.review_count} />
        )}
        <p className="product-description">{description}</p>
      </div>
      <div className="price-container">
        <span className="price">{formatPrice(price)}</span>
      </div>
      <div className="button-container">
        <button onClick={() => onAddToCart(product)} disabled={isOutOfStock}>
          {isOutOfStock ? 'Out of stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;

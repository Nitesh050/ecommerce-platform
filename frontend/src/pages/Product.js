import React from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductReview from '../components/ProductReview';
import ReviewForm from '../components/ReviewForm';
import StarRating from '../components/StarRating';
import { useProduct } from '../hooks/useProduct';
import { formatPrice } from '../utils/currency';
import '../styles/Product.css';

const ProductPage = ({ token, onAddToCart, onSessionExpired }) => {
  const { id } = useParams();
  const { product, reviews, status, reload } = useProduct(id);

  if (status === 'loading') {
    return <main className="product-status" role="status">Loading product...</main>;
  }

  if (status === 'missing') {
    return (
      <main className="product-status">
        <h1>Product not found</h1>
        <Link to="/">Back to shopping</Link>
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="product-status" role="alert">
        <p>We couldn't load this product.</p>
        <button onClick={reload}>Try again</button>
      </main>
    );
  }

  const isOutOfStock = product.stock_quantity === 0;

  return (
    <main className="product-page">
      <Link to="/" className="product-page-back">← All products</Link>

      <div className="product-page-main">
        <img src={product.image || '/images/placeholder.svg'} alt={product.name} />
        <div>
          <h1>{product.name}</h1>
          {product.review_count > 0 && (
            <StarRating rating={product.average_rating} count={product.review_count} />
          )}
          <p className="product-page-price">{formatPrice(product.price)}</p>
          <p>{product.description}</p>
          <button
            className="auth-submit"
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Out of stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      <section className="product-page-reviews">
        <h2>Customer reviews</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <ul>
            {reviews.map((review) => <ProductReview key={review.id} review={review} />)}
          </ul>
        )}
        <ReviewForm
          productId={product.id}
          token={token}
          onReviewAdded={reload}
          onSessionExpired={onSessionExpired}
        />
      </section>
    </main>
  );
};

export default ProductPage;

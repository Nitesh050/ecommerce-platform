import React from 'react';
import '../styles/ProductReview.css';

const StarRating = ({ rating, count }) => {
  const filled = Math.round(rating);

  return (
    <span className="star-rating">
      <span role="img" aria-label={`${rating} out of 5 stars`}>
        {'★'.repeat(filled)}{'☆'.repeat(5 - filled)}
      </span>
      {count !== undefined && (
        <span className="star-rating-count">
          {rating} ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </span>
  );
};

export default StarRating;

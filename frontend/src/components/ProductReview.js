import React from 'react';
import PropTypes from 'prop-types';
import StarRating from './StarRating';
import { formatDate } from '../utils/date';
import '../styles/ProductReview.css';

const ProductReview = ({ review }) => (
  <li className="review-display">
    <StarRating rating={review.rating} />
    <span className="review-date">
      {review.reviewer || 'Former customer'} · {formatDate(review.created_at)}
    </span>
    {/* Written by customers, so always shown as plain text, never as HTML. */}
    <p className="review-body">{review.body}</p>
  </li>
);

ProductReview.propTypes = {
  review: PropTypes.shape({
    rating: PropTypes.number.isRequired,
    body: PropTypes.string.isRequired,
    created_at: PropTypes.string.isRequired,
    reviewer: PropTypes.string
  }).isRequired
};

export default ProductReview;

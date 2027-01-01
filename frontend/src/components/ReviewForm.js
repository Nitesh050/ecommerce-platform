import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { API_BASE } from '../config';
import '../styles/Auth.css';

const RATINGS = [
  { value: 5, label: '5 - Excellent' },
  { value: 4, label: '4 - Good' },
  { value: 3, label: '3 - Average' },
  { value: 2, label: '2 - Poor' },
  { value: 1, label: '1 - Very poor' }
];

// Only customers who ordered the product get the form. The server checks this too.
const ReviewForm = ({ productId, token, onReviewAdded, onSessionExpired }) => {
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setStatus('');
    if (!token) return undefined;
    let ignore = false;

    const load = async () => {
      try {
        const response = await fetch(`${API_BASE}/products/${productId}/reviews/status`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (ignore) return;
        if (response.status === 401) onSessionExpired();
        else setStatus(response.ok ? data.status : 'error');
      } catch (err) {
        if (!ignore) setStatus('error');
      }
    };

    load();
    return () => {
      ignore = true;
    };
    // onSessionExpired is a new function on every render, so it is left out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating: Number(rating), body })
      });
      const data = await response.json();

      if (response.status === 401) {
        onSessionExpired();
      } else if (!response.ok) {
        setError(data.error || 'Could not save your review. Please try again.');
      } else {
        setStatus('already_reviewed');
        onReviewAdded();
      }
    } catch (err) {
      setError('Could not reach the server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <p className="review-note">
        Ordered this product? <Link to="/login" state={{ from: pathname }}>Log in to review it</Link>
      </p>
    );
  }
  if (status === 'not_ordered') {
    return <p className="review-note">Only customers who ordered this product can review it.</p>;
  }
  if (status === 'already_reviewed') {
    return <p className="review-note">Thank you for reviewing this product.</p>;
  }
  if (status === 'error') {
    return <p className="review-note">Reviews can't be added right now. Please try again later.</p>;
  }
  if (status !== 'allowed') return null;

  return (
    <form className="auth-form review-form" onSubmit={handleSubmit}>
      <h3>Write a review</h3>
      <label htmlFor="review-rating">Rating</label>
      <select id="review-rating" value={rating} onChange={(e) => setRating(e.target.value)} required>
        <option value="" disabled>Choose a rating</option>
        {RATINGS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
      <label htmlFor="review-body">Your review</label>
      <textarea
        id="review-body"
        rows="4"
        maxLength={1000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
      />
      {error && <p className="auth-form-error" role="alert">{error}</p>}
      <button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Submit review'}
      </button>
    </form>
  );
};

export default ReviewForm;

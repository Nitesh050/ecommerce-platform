import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

// Loads one product and its reviews.
export const useProduct = (id) => {
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'missing' | 'error'
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStatus('loading');
  }, [id]);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const url = `${API_BASE}/products/${encodeURIComponent(id)}`;
        const [productResponse, reviewsResponse] = await Promise.all([
          fetch(url),
          fetch(`${url}/reviews`)
        ]);
        if (ignore) return;
        if (productResponse.status === 404) {
          setStatus('missing');
          return;
        }
        if (!productResponse.ok || !reviewsResponse.ok) throw new Error('Could not load product');

        const [productData, reviewsData] = await Promise.all([
          productResponse.json(),
          reviewsResponse.json()
        ]);
        if (ignore) return;
        setProduct(productData);
        setReviews(reviewsData);
        setStatus('ready');
      } catch (err) {
        if (!ignore) setStatus('error');
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { product, reviews, status, reload };
};

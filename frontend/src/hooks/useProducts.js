import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  const loadProducts = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await fetch(`${API_BASE}/products`);
      if (!response.ok) throw new Error('Could not load products');
      setProducts(await response.json());
      setStatus('ready');
    } catch (err) {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return { products, status, reload: loadProducts };
};

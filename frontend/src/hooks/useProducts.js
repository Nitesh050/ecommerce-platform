import { useState, useEffect, useCallback, useRef } from 'react';
import { API_BASE } from '../config';

const SEARCH_DELAY_MS = 250;

export const useProducts = ({ search = '', category = '', sort = '' } = {}) => {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [attempt, setAttempt] = useState(0);
  const previousSearch = useRef(search);

  useEffect(() => {
    let ignore = false; // Set when a newer search replaces this one.

    const load = async () => {
      try {
        const filters = Object.entries({ search, category, sort }).filter(([, value]) => value);
        const query = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_BASE}/products${query ? `?${query}` : ''}`);
        if (!response.ok) throw new Error('Could not load products');
        const data = await response.json();
        if (ignore) return;
        setProducts(data);
        setStatus('ready');
      } catch (err) {
        if (!ignore) setStatus('error');
      }
    };

    // Wait for a pause in typing, but load straight away the first time.
    const delay = previousSearch.current === search ? 0 : SEARCH_DELAY_MS;
    previousSearch.current = search;
    const timer = setTimeout(load, delay);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, category, sort, attempt]);

  const reload = useCallback(() => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  return { products, status, reload };
};

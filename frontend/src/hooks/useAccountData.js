import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

// Loads data that needs a login, such as `/orders` or `/admin/reviews`.
// reload() keeps the old data on screen until the new data arrives.
export const useAccountData = (path, token, onSessionExpired) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setData(null);
  }, [path, token]);

  useEffect(() => {
    if (!token) return undefined;
    let ignore = false; // Set when the page changes before the reply arrives.
    setError('');

    const load = async () => {
      try {
        const response = await fetch(`${API_BASE}${path}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const body = await response.json();
        if (ignore) return;
        if (response.status === 401) {
          onSessionExpired();
        } else if (!response.ok) {
          setError(body.error || 'Something went wrong. Please try again.');
        } else {
          setData(body);
        }
      } catch (err) {
        if (!ignore) setError('Could not reach the server. Please try again.');
      }
    };

    load();
    return () => {
      ignore = true;
    };
    // onSessionExpired is a new function on every render, so it is left out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, token, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, error, reload };
};

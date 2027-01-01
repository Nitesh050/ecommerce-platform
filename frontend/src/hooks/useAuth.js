import { useState, useEffect } from 'react';
import { API_BASE } from '../config';

// Read on the first render, so pages don't briefly show the logged-out view.
const readStoredSession = () => {
  try {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    return token && user ? { token, user } : { token: null, user: null };
  } catch (err) {
    return { token: null, user: null };
  }
};

export const useAuth = () => {
  const [{ user, token }, setSession] = useState(readStoredSession);

  // The stored details can be out of date, for example after becoming an admin.
  useEffect(() => {
    if (!token) return undefined;
    let ignore = false;

    const refreshUser = async () => {
      try {
        const response = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) return; // useCart handles an expired session.
        const freshUser = await response.json();
        if (ignore) return;
        localStorage.setItem('user', JSON.stringify(freshUser));
        setSession({ token, user: freshUser });
      } catch (err) {
        // Offline: keep using the stored details.
      }
    };

    refreshUser();
    return () => {
      ignore = true;
    };
  }, [token]);

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setSession({ token: newToken, user: newUser });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setSession({ token: null, user: null });
  };

  return { user, token, login, logout };
};

import { useState } from 'react';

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

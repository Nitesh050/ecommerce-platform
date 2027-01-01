import { useState, useEffect, useRef } from 'react';
import { API_BASE } from '../config';

const OFFLINE_MESSAGE = 'Could not reach the server. Please try again.';
const EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';

const cartRequest = (authToken, path = '', method = 'GET', body) =>
  fetch(`${API_BASE}/cart${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${authToken}`,
      ...(body && { 'Content-Type': 'application/json' })
    },
    ...(body && { body: JSON.stringify(body) })
  });

export const useCart = (token, onSessionExpired) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(Boolean(token));
  const [cartError, setCartError] = useState('');

  // Lets a slow response be ignored if the user has logged out or switched
  // accounts since the request was sent.
  const currentToken = useRef(token);

  const toggleCart = () => setIsCartOpen((open) => !open);
  const closeCart = () => setIsCartOpen(false);
  const clearCartError = () => setCartError('');
  const clearCart = () => setCart([]);

  const expireSession = () => {
    setCartError(EXPIRED_MESSAGE);
    onSessionExpired();
  };

  // Every /cart route replies with the full updated cart.
  const syncCart = async (path, method, body) => {
    setIsUpdating(true);
    try {
      const response = await cartRequest(token, path, method, body);
      const data = await response.json();
      if (currentToken.current !== token) return;

      if (response.status === 401) {
        expireSession();
      } else if (!response.ok) {
        setCartError(data.error || 'Could not update your cart. Please try again.');
      } else {
        setCart(data);
        if (method) setCartError('');
      }
    } catch (err) {
      if (currentToken.current === token) setCartError(OFFLINE_MESSAGE);
    } finally {
      setIsUpdating(false);
    }
  };

  // Logging in (or refreshing while logged in) loads the saved cart. Logging
  // out empties the cart so it can't be merged into the next login.
  useEffect(() => {
    currentToken.current = token;
    if (token) {
      syncCart();
    } else {
      setCart([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addToCart = async (product) => {
    if (token) {
      await syncCart('', 'POST', { productId: product.id, quantity: 1 });
      return;
    }

    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...items, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = async (id) => {
    if (token) {
      await syncCart(`/${id}`, 'DELETE');
      return;
    }
    setCart((items) => items.filter((item) => item.id !== id));
  };

  const updateQuantity = async (id, quantity) => {
    if (quantity < 1) return;
    if (token) {
      await syncCart(`/${id}`, 'PUT', { quantity });
      return;
    }
    setCart((items) => items.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  // Call at login, before the new token is stored: saves the guest cart to the
  // account. Storing the token then loads the combined cart. Returns true if
  // any item could not be saved.
  const mergeGuestCart = async (newToken) => {
    setCartError('');
    if (token) return false; // Already logged in, so this cart isn't a guest cart.

    let failed = false;
    for (const item of cart) {
      try {
        const response = await cartRequest(newToken, '', 'POST', {
          productId: item.id,
          quantity: item.quantity
        });
        if (!response.ok) failed = true;
      } catch (err) {
        failed = true;
      }
    }
    return failed;
  };

  const getTotalPrice = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const getTotalItems = () => cart.reduce((total, item) => total + item.quantity, 0);

  return {
    cart,
    isCartOpen,
    isUpdating,
    cartError,
    setCartError,
    clearCartError,
    clearCart,
    expireSession,
    toggleCart,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    mergeGuestCart,
    getTotalPrice,
    getTotalItems
  };
};

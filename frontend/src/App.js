import { Routes, Route } from 'react-router-dom';
import './styles/App.css';
import Header from './components/Header';
import Cart from './components/Cart';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/Login';
import SignupPage from './pages/Signup';
import PaymentPage from './pages/Payment';
import ProductPage from './pages/Product';
import OrdersPage from './pages/Orders';
import OrderDetailPage from './pages/OrderDetail';
import { useCart } from './hooks/useCart';
import { useAuth } from './hooks/useAuth';

function App() {
  const { user, token, login, logout } = useAuth();
  const {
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
  } = useCart(token, logout);

  const handleLoginSuccess = async (newToken, newUser) => {
    const someItemsFailed = await mergeGuestCart(newToken);
    login(newToken, newUser);
    if (someItemsFailed) {
      setCartError('Some items could not be added to your saved cart.');
    }
  };

  return (
    <div className="App">
      <Header cartCount={getTotalItems()} toggleCart={toggleCart} user={user} onLogout={logout} />

      {cartError && (
        <div className="app-alert" role="alert">
          <span>{cartError}</span>
          <button onClick={clearCartError} aria-label="Dismiss message">×</button>
        </div>
      )}

      <Cart
        isOpen={isCartOpen}
        cart={cart}
        isUpdating={isUpdating}
        removeFromCart={removeFromCart}
        updateQuantity={updateQuantity}
        getTotalPrice={getTotalPrice}
        closeCart={closeCart}
      />

      <Routes>
        <Route path="/" element={<HomePage onAddToCart={addToCart} />} />
        <Route path="/products/:id" element={
          <ProductPage token={token} onAddToCart={addToCart} onSessionExpired={expireSession} />
        } />
        <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/payment" element={
          <PaymentPage
            cart={cart}
            isCartUpdating={isUpdating}
            getTotalPrice={getTotalPrice}
            token={token}
            onOrderPlaced={clearCart}
            onSessionExpired={expireSession}
          />
        } />
        <Route path="/orders" element={<OrdersPage token={token} onSessionExpired={expireSession} />} />
        <Route path="/orders/:id" element={<OrderDetailPage token={token} onSessionExpired={expireSession} />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;

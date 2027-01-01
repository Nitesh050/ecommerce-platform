import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

const products = [
  { id: 1, name: 'Floral Paradise', price: 749, description: 'Jasmine', image: '/a.png' },
  { id: 2, name: 'Ocean Breeze', price: 649, description: 'Sea salt', image: '/b.png' }
];

// A small stand-in for the backend with one saved cart.
let savedCart;
let sessionExpired;
let productsFail;

const reply = (status, data) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });

const fakeFetch = (url, { method = 'GET', body } = {}) => {
  const path = new URL(url).pathname;
  const data = body && JSON.parse(body);

  if (path === '/products') return productsFail ? reply(500, {}) : reply(200, products);
  if (path === '/auth/login') {
    return reply(200, { id: 1, name: 'Test', email: 'test@example.com', token: 'token-1' });
  }
  if (sessionExpired) return reply(401, { error: 'Invalid or expired token' });

  const id = Number(path.split('/')[2]);
  if (method === 'POST') {
    const existing = savedCart.find((item) => item.id === data.productId);
    savedCart = existing
      ? savedCart.map((item) =>
          item === existing ? { ...item, quantity: item.quantity + data.quantity } : item
        )
      : [...savedCart, { ...products.find((p) => p.id === data.productId), quantity: data.quantity }];
  } else if (method === 'PUT') {
    savedCart = savedCart.map((item) => (item.id === id ? { ...item, quantity: data.quantity } : item));
  } else if (method === 'DELETE') {
    savedCart = savedCart.filter((item) => item.id !== id);
  }
  return reply(200, savedCart);
};

beforeEach(() => {
  savedCart = [];
  sessionExpired = false;
  productsFail = false;
  localStorage.clear();
  global.fetch = jest.fn(fakeFetch);
});

const renderApp = (route = '/') =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );

const startLoggedIn = () => {
  localStorage.setItem('token', 'token-1');
  localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test' }));
};

const addFirstProduct = async () =>
  fireEvent.click((await screen.findAllByRole('button', { name: /add to cart/i }))[0]);

const cartButton = () => screen.getByRole('button', { name: /toggle cart/i });

const logIn = async () => {
  fireEvent.click(screen.getByRole('link', { name: /login/i }));
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'test@example.com' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
  fireEvent.click(screen.getByRole('button', { name: /^log in$/i }));
  await screen.findByRole('button', { name: /log out/i });
};

test('loads the product grid from the API', async () => {
  renderApp();
  expect(screen.getByText(/loading products/i)).toBeInTheDocument();
  expect(await screen.findByText('Floral Paradise')).toBeInTheDocument();
});

test('offers a retry when products fail to load', async () => {
  productsFail = true;
  renderApp();
  const retry = await screen.findByRole('button', { name: /try again/i });
  productsFail = false;
  fireEvent.click(retry);
  expect(await screen.findByText('Floral Paradise')).toBeInTheDocument();
});

test('guest can add a product and change its quantity', async () => {
  renderApp();
  await addFirstProduct();
  fireEvent.click(cartButton());
  expect(screen.getByText('Shopping Cart')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
  expect(cartButton()).toHaveTextContent('2');
  fireEvent.click(screen.getByRole('button', { name: /decrease quantity/i }));
  expect(cartButton()).toHaveTextContent('1');
  expect(screen.getByRole('button', { name: /decrease quantity/i })).toBeDisabled();
});

test('logged-in quantity changes are saved', async () => {
  startLoggedIn();
  savedCart = [{ ...products[0], quantity: 1 }];
  renderApp();
  await waitFor(() => expect(cartButton()).toHaveTextContent('1'));
  fireEvent.click(cartButton());
  await waitFor(() => expect(screen.getByRole('button', { name: /increase quantity/i })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
  await waitFor(() => expect(cartButton()).toHaveTextContent('2'));
  expect(savedCart[0].quantity).toBe(2);
});

test('guest cart merges at login, and logging in again does not double it', async () => {
  renderApp();
  await addFirstProduct();
  await logIn();
  await waitFor(() => expect(cartButton()).toHaveTextContent('1'));

  fireEvent.click(screen.getByRole('button', { name: /log out/i }));
  expect(cartButton()).toHaveTextContent('0');

  await logIn();
  await waitFor(() => expect(cartButton()).toHaveTextContent('1'));
  expect(savedCart[0].quantity).toBe(1);
});

test('an expired session logs the user out and says so', async () => {
  startLoggedIn();
  sessionExpired = true;
  renderApp();
  expect(await screen.findByText(/session has expired/i)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /log out/i })).not.toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('shows a message when the cart cannot be updated', async () => {
  startLoggedIn();
  renderApp();
  await screen.findByText('Floral Paradise');
  global.fetch.mockImplementation(() => Promise.reject(new Error('offline')));
  await addFirstProduct();
  expect(await screen.findByText(/could not reach the server/i)).toBeInTheDocument();
});

test('renders the login page at /login', () => {
  renderApp('/login');
  expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
});

test('renders the signup page at /signup', () => {
  renderApp('/signup');
  expect(screen.getByRole('heading', { name: /sign up/i })).toBeInTheDocument();
});

test('signup form flags mismatched passwords', () => {
  renderApp('/signup');

  fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Test User' } });
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'test@example.com' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
  fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'password456' } });
  fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));

  expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
});

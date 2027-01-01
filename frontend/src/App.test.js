import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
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
let orderError;
let orders;
let reviews;
let reviewStatus;
let role;
let adminOrder;
let changes;

const reply = (status, data) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });

const fakeFetch = (url, { method = 'GET', body } = {}) => {
  const { pathname: path, searchParams } = new URL(url);
  const data = body && JSON.parse(body);

  if (path === '/auth/me') {
    return sessionExpired
      ? reply(401, { error: 'Invalid or expired token' })
      : reply(200, { id: 1, name: 'Test', email: 'test@example.com', role });
  }
  if (path.startsWith('/admin') || (path.startsWith('/products') && ['PUT', 'DELETE'].includes(method))
      || (path === '/products' && method === 'POST')) {
    if (method !== 'GET') changes.push({ method, path, data });
    if (path.startsWith('/admin/orders/')) {
      adminOrder = { ...adminOrder, status: data.status, next_statuses: [] };
      return reply(200, {});
    }
    if (path === '/admin/orders') return reply(200, { orders: [adminOrder], has_more: false });
    if (path === '/admin/reviews') return reply(200, { reviews: [], has_more: false });
    return reply(200, {});
  }
  if (path === '/products') {
    const search = (searchParams.get('search') || '').toLowerCase();
    return productsFail
      ? reply(500, {})
      : reply(200, products.filter((p) => p.name.toLowerCase().includes(search)));
  }
  if (path.endsWith('/reviews/status')) return reply(200, { status: reviewStatus });
  if (path.endsWith('/reviews')) {
    if (method === 'GET') return reply(200, reviews);
    reviews = [{ id: 1, reviewer: 'Test', created_at: '2027-01-01T10:00:00Z', ...data }];
    return reply(201, reviews[0]);
  }
  if (path.startsWith('/products/')) {
    const product = products.find((p) => p.id === Number(path.split('/')[2]));
    return product ? reply(200, product) : reply(404, { error: 'Product not found' });
  }
  if (path === '/auth/login') {
    return reply(200, { id: 1, name: 'Test', email: 'test@example.com', token: 'token-1' });
  }
  if (sessionExpired) return reply(401, { error: 'Invalid or expired token' });

  const id = Number(path.split('/')[2]);
  if (path.startsWith('/orders')) {
    if (method === 'POST') {
      if (orderError) return reply(409, { error: orderError });
      const total = savedCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      orders = [{
        id: 7, status: 'pending', total_amount: total, created_at: '2027-01-01T10:00:00Z',
        item_count: savedCart.length, items: savedCart,
        ...Object.fromEntries(Object.entries(data.delivery).map(([k, v]) => [`delivery_${k}`, v]))
      }];
      savedCart = [];
      return reply(201, orders[0]);
    }
    if (!id) return reply(200, orders);
    const order = orders.find((o) => o.id === id);
    return order ? reply(200, order) : reply(404, { error: 'Order not found' });
  }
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
  orderError = null;
  orders = [];
  reviews = [];
  reviewStatus = 'allowed';
  role = 'customer';
  changes = [];
  adminOrder = {
    id: 7, status: 'pending', total_amount: 749, created_at: '2027-01-01T10:00:00Z',
    delivery_name: 'Asha', delivery_address: '1 Test Street', delivery_city: 'Pune',
    delivery_state: 'MH', delivery_pincode: '411001', delivery_phone: '9876543210',
    customer_email: 'asha@example.com', items: [{ id: 1, name: 'Floral Paradise', quantity: 1 }],
    next_statuses: ['paid', 'cancelled']
  };
  window.scrollTo = jest.fn();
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

const fillDelivery = async () => {
  const values = {
    'Full name': 'Test User', 'Phone number': '9876543210', Address: '1 Test Street',
    City: 'Pune', State: 'Maharashtra', 'PIN code': '411001'
  };
  await screen.findByLabelText('Full name');
  Object.entries(values).forEach(([label, value]) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  );
  const button = screen.getByRole('button', { name: /place order/i });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
};

test('placing an order shows the confirmation, empties the cart and appears in history', async () => {
  startLoggedIn();
  savedCart = [{ ...products[0], quantity: 2 }];
  renderApp('/payment');
  await fillDelivery();

  expect(await screen.findByText(/your order has been placed/i)).toBeInTheDocument();
  expect(screen.getByText(/1 Test Street/)).toBeInTheDocument();
  expect(cartButton()).toHaveTextContent('0');

  fireEvent.click(screen.getByRole('link', { name: /all orders/i }));
  expect(await screen.findByText('Order #7')).toBeInTheDocument();
  expect(screen.getByText('₹1,498')).toBeInTheDocument();
});

test('a stock problem is shown at checkout and the cart is kept', async () => {
  startLoggedIn();
  savedCart = [{ ...products[0], quantity: 2 }];
  orderError = 'Only 1 of Floral Paradise left.';
  renderApp('/payment');
  await fillDelivery();

  expect(await screen.findByText(/only 1 of floral paradise left/i)).toBeInTheDocument();
  expect(cartButton()).toHaveTextContent('2');
});

test('a guest is sent to log in at checkout and returns with the cart', async () => {
  renderApp();
  await addFirstProduct();
  fireEvent.click(cartButton());
  fireEvent.click(screen.getByRole('button', { name: /proceed to payment/i }));
  fireEvent.click(screen.getByRole('link', { name: /^log in$/i }));
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'test@example.com' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
  fireEvent.click(screen.getByRole('button', { name: /^log in$/i }));

  expect(await screen.findByLabelText('Full name')).toBeInTheDocument();
  expect(cartButton()).toHaveTextContent('1');
});

test('order history asks guests to log in', () => {
  renderApp('/orders');
  expect(screen.getByText(/log in to see your orders/i)).toBeInTheDocument();
});

test('out-of-stock products cannot be added', async () => {
  global.fetch.mockImplementation(() => reply(200, [{ ...products[0], stock_quantity: 0 }]));
  renderApp();
  expect(await screen.findByRole('button', { name: /out of stock/i })).toBeDisabled();
});

test('search filters the products and says when nothing matches', async () => {
  renderApp();
  await screen.findByText('Floral Paradise');
  const search = screen.getByRole('searchbox', { name: /search products/i });

  fireEvent.change(search, { target: { value: 'ocean' } });
  await waitFor(() => expect(screen.queryByText('Floral Paradise')).not.toBeInTheDocument());
  expect(screen.getByText('Ocean Breeze')).toBeInTheDocument();

  fireEvent.change(search, { target: { value: 'zzz' } });
  expect(await screen.findByText(/no products match/i)).toBeInTheDocument();
});

test('a product card opens the product page', async () => {
  renderApp();
  fireEvent.click(await screen.findByRole('link', { name: 'Floral Paradise' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Floral Paradise' })).toBeInTheDocument();
  expect(screen.getByText(/no reviews yet/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /log in to review/i })).toBeInTheDocument();
});

test('an unknown product shows a not found message', async () => {
  renderApp('/products/999');
  expect(await screen.findByText(/product not found/i)).toBeInTheDocument();
});

test('a customer can post a review, shown as plain text', async () => {
  startLoggedIn();
  renderApp('/products/1');
  fireEvent.change(await screen.findByLabelText('Rating'), { target: { value: '4' } });
  fireEvent.change(screen.getByLabelText('Your review'), { target: { value: '<b>I <3 it</b>' } });
  fireEvent.click(screen.getByRole('button', { name: /submit review/i }));

  expect(await screen.findByRole('img', { name: '4 out of 5 stars' })).toBeInTheDocument();
  expect(screen.getByText('<b>I <3 it</b>')).toBeInTheDocument();
  expect(screen.queryByLabelText('Rating')).not.toBeInTheDocument();
});

test('customers who did not order the product cannot review it', async () => {
  startLoggedIn();
  reviewStatus = 'not_ordered';
  renderApp('/products/1');
  expect(await screen.findByText(/only customers who ordered/i)).toBeInTheDocument();
  expect(screen.queryByLabelText('Rating')).not.toBeInTheDocument();
});

test.each([
  ['New Arrivals', 'New Arrivals', 'sort=new'],
  ['Best Sellers', 'Best Sellers', 'sort=best'],
  ['Gift Sets', 'Gift Sets', 'category=gift-set'],
  ['Collections', 'Collections', null],
  ['About Us', 'About Senture', null]
])('menu button %s opens its page', async (label, heading, query) => {
  renderApp();
  await screen.findByText('Floral Paradise');
  const menu = screen.getByRole('navigation', { name: 'Main' });
  fireEvent.click(within(menu).getByRole('link', { name: label }));

  expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  expect(within(menu).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  if (query) {
    await waitFor(() =>
      expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining(`/products?${query}`))
    );
  }
  if (label !== 'About Us') expect(await screen.findByText('Floral Paradise')).toBeInTheDocument();
});

test('a collection link filters by category', async () => {
  renderApp('/collections');
  fireEvent.click(screen.getByRole('link', { name: 'Woody' }));
  await waitFor(() =>
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/products?category=woody'))
  );
  expect(await screen.findByText('Floral Paradise')).toBeInTheDocument();
});

test('help and unknown pages render', () => {
  const { unmount } = renderApp('/help');
  expect(screen.getByRole('heading', { name: /help & support/i })).toBeInTheDocument();
  unmount();
  renderApp('/nothing-here');
  expect(screen.getByText(/page not found/i)).toBeInTheDocument();
});

test('customers see no admin link and no admin data', async () => {
  startLoggedIn();
  renderApp('/admin');
  expect(await screen.findByText(/don't have access/i)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalledWith(expect.stringContaining('/admin'), expect.anything());
});

test('an admin can cancel an order after confirming', async () => {
  role = 'admin';
  startLoggedIn();
  renderApp('/admin');
  fireEvent.click(await screen.findByRole('button', { name: /cancel order/i }));
  expect(changes).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: 'Yes' }));

  expect(await screen.findByText('cancelled', { selector: '.order-status' })).toBeInTheDocument();
  expect(changes).toEqual([
    { method: 'PATCH', path: '/admin/orders/7', data: { status: 'cancelled' } }
  ]);
});

test('an admin can edit a product', async () => {
  role = 'admin';
  startLoggedIn();
  renderApp('/admin/products');
  fireEvent.click(await screen.findByRole('button', { name: 'Edit Floral Paradise' }));
  fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '12' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(await screen.findByRole('button', { name: 'Edit Floral Paradise' })).toBeInTheDocument();
  expect(changes[0]).toMatchObject({
    method: 'PUT', path: '/products/1', data: { price: 749, stock_quantity: 12 }
  });
});

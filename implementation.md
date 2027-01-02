# Implementation Status: Senture Perfumes

Last updated: 2 January 2027

Shoppers can browse, sign up, log in, fill a cart and reach the checkout page. They can place an order and see their order history. They cannot pay online yet.

**Stack:** React (Create React App), Express 5, MySQL, JWT login

This status comes from reading the code and running the automated tests: 30 for the frontend and 24 for the backend, all passing.

## Covered

### Database ([schema.sql](backend/database/schema.sql))
- [x] Tables: `users`, `products`, `reviews`, `cart_items`, `orders`, `order_items`
- [x] Foreign keys, and one cart row per user and product
- [x] Indexes for all current queries, created by the primary, unique and foreign keys

### Backend API

| Method | Route | Login required | Purpose |
|---|---|---|---|
| POST | `/auth/signup` | No | Create an account |
| POST | `/auth/login` | No | Log in and get a 1-hour token |
| GET | `/auth/me` | Yes | Return the logged-in user's details and role |
| GET | `/products` | No | List products. Filters: `?search=`, `?category=`, `?sort=new`, `?sort=best` |
| GET | `/products/:id` | No | Get one product |
| POST | `/products` | Admin only | Create a product |
| PUT | `/products/:id` | Admin only | Update a product |
| DELETE | `/products/:id` | Admin only | Delete a product |
| GET | `/products/:id/reviews` | No | List a product's reviews |
| GET | `/products/:id/reviews/status` | Yes | Check whether the user can review it |
| POST | `/products/:id/reviews` | Yes | Review a product the user ordered |
| GET | `/cart` | Yes | Get the user's cart |
| POST | `/cart` | Yes | Add an item or increase its quantity |
| PUT | `/cart/:productId` | Yes | Set an exact quantity |
| DELETE | `/cart/:productId` | Yes | Remove an item |
| POST | `/orders` | Yes | Turn the cart into an order |
| GET | `/orders` | Yes | List the user's orders |
| GET | `/orders/:id` | Yes | Get one of the user's orders |
| GET | `/admin/orders` | Admin only | List all orders, or filter with `?status=` |
| PATCH | `/admin/orders/:id` | Admin only | Change an order's status; cancelling returns the stock |
| GET | `/admin/reviews` | Admin only | List all reviews |
| DELETE | `/admin/reviews/:id` | Admin only | Remove a review |

- [x] Passwords hashed with bcrypt
- [x] Orders checked against stock and saved in one transaction, so stock can't be oversold
- [x] Email format and password length (at least 8 characters) checked at signup
- [x] Repeated login and signup attempts blocked for a while
- [x] Browser access limited to the store's own site, and security headers set
- [x] The API refuses to start with a short `JWT_SECRET`
- [x] SQL values passed as query parameters, which protects against SQL injection

### Frontend
- [x] Pages: home, product, login, signup, checkout, order history, order details
- [x] Login kept after a page refresh
- [x] Cart for guests (in memory) and logged-in users (in the database)
- [x] Guest cart merged into the account at login
- [x] Order summary on the checkout page
- [x] Products loaded from the API, with loading and error states
- [x] Product search by name or description
- [x] Star ratings and reviews, only from customers who ordered the product
- [x] Collections, New Arrivals, Best Sellers, Gift Sets, About and Help pages
- [x] Admin page for products, stock, orders and reviews
- [x] Quantity buttons in the cart
- [x] Cart cleared on logout, so items are not added twice at the next login
- [x] Expired logins end the session, and failed cart actions show a message

### Tooling
- [x] SureShot security scan on every push to `master`
- [x] Backend tests for login, products, cart, orders, reviews and admin ([how to run them](backend/README.md#tests))

## Partly covered

| Feature | Works now | Missing |
|---|---|---|
| Products | 15 products loaded from the database | Real images for 14 of them |
| Payment | Checkout saves the order as `pending` | Payment gateway |
| Social login | Nothing; the buttons are hidden with `SHOW_SOCIAL_LOGIN` in `frontend/src/config.js` | The Google, Facebook and Apple logins |
| Gift Sets | Page exists | Products; add them on the admin page with the Gift Set category |

## To do

### 1. Fix first (done)
- [x] Only admins can create, edit or delete products
- [x] Clear the cart on logout
- [x] Handle expired logins
- [x] Show cart errors

### 2. Connect products to the database
- [x] Seed file with the 15 products ([seed.sql](backend/database/seed.sql))
- [x] Load home page products from the API
- [x] Quantity controls in the cart
- [ ] Replace the placeholder image on 14 products
- [ ] Set real stock quantities. The seed file uses 50 for every product.
- [x] Make the store owner's account an admin (see below)

### 3. Orders (done)
- [x] Delivery address at checkout (Indian phone numbers and PIN codes only)
- [x] `POST /orders`, with prices taken from the database
- [x] Stock checked and reduced in the same transaction
- [x] `GET /orders` and `GET /orders/:id`
- [x] Order history and order detail pages
- [x] "Out of stock" shown on product cards

### 4. Payment
- [ ] Choose a payment gateway
- [ ] Create the payment on the backend, using the order total stored there
- [ ] Verify the payment on the backend before marking an order as `paid`
- [ ] Success and failure pages
- [x] Admins can cancel an order, which returns its stock
- [ ] Cancel unpaid orders automatically. A `pending` order holds its stock until an admin cancels it.

### 5. More features
- [x] Reviews API and form
- [x] Product detail page and search
- [x] Product categories
- [ ] Once payment works, accept reviews only for paid or delivered orders. Any order that isn't cancelled counts for now.
- [x] Admin page for products, orders and reviews
- [ ] Upload product images from the admin page
- [ ] Replace the placeholder phone number and add social media addresses in `frontend/src/config.js`
- [ ] Password reset
- [ ] Social login (optional; the buttons are hidden until it exists)

### 6. Before going live
- [x] Validate product details and cart quantities
- [x] Validate email format and password length at signup
- [x] Limit repeated login attempts
- [x] Allow only the store's own site in CORS. Set `CORS_ORIGINS` on the live server.
- [x] API address and port can be set with `REACT_APP_API_URL` (frontend) and `PORT` (backend)
- [x] Add backend error handling for the auth and product routes
- [x] Write backend tests for login, cart and orders
- [x] Update backend packages with known security holes
- [ ] Upgrade React Router to version 7, which fixes known security holes
- [ ] Replace Create React App (`react-scripts`), whose build tools have known security holes
- [ ] Use database migrations. `schema.sql` **deletes all existing tables and data** each time it runs.
- [x] Update both READMEs
- [ ] Deploy the frontend, backend and database

## Running the project

1. Create a MySQL database and run `backend/database/schema.sql` in it. Do this only for a new database, because the file deletes existing tables.
   For a database created with an older `schema.sql`, run `npm run db:add-role`, `npm run db:add-delivery`, `npm run db:add-ratings` and `npm run db:add-categories` in `backend` once each instead.
2. Create `backend/.env` with `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` and `JWT_SECRET` (at least 32 random characters). Do not commit this file.
3. Start the backend from the project root. It runs on http://localhost:3001.

   ```bash
   cd backend
   npm install
   npm run db:seed   # adds the starter products; safe to repeat
   npm run dev
   ```

4. In a second terminal, start the frontend from the project root. It runs on http://localhost:3000, or offers another port if that one is busy. Start the backend first so the frontend does not take port 3001.

   ```bash
   cd frontend
   npm install
   npm start
   ```

### Making an account an admin

Run this in MySQL with the account's email:

```sql
UPDATE users SET role = 'admin' WHERE email = 'owner@example.com';
```

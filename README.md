# Senture Perfumes — E-commerce Platform

A full-stack perfume storefront: a React frontend on top of an Express REST API backed by MySQL, with JWT authentication and a per-user server-side cart.

## Features

- **Auth**: signup and login with bcrypt-hashed passwords; JWT-protected routes (`/auth/me`, `/cart/*`, `/orders/*`)
- **Products**: catalog served from the database with stock tracking; only admins can create, edit or delete products
- **Cart**: persisted per user in the database, with one row per user and product enforced by a unique key; guest carts merge into the account at login
- **Orders**: checkout with a delivery address (India only), order history, and stock checks in a single transaction so items can't be oversold. Online payment is not built yet, so orders are saved as `pending`
- **Schema** for users, products, reviews, cart items, orders and order items, using foreign keys and cascading deletes
- **CI security scan** with [SureShot](https://github.com/Nitesh050/SureShot) on every push

## Tech stack

**Frontend** React 19 · React Router · DOMPurify
**Backend** Node.js · Express 5 · MySQL (`mysql2`) · JWT · bcryptjs

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/auth/signup` | | Create an account |
| `POST` | `/auth/login` | | Get a JWT |
| `GET` | `/auth/me` | ✓ | Current user |
| `GET` | `/products`, `/products/:id` | | List or get products |
| `POST` / `PUT` / `DELETE` | `/products[/:id]` | Admin | Manage products |
| `GET` / `POST` | `/cart` | ✓ | View cart or add an item |
| `PUT` / `DELETE` | `/cart/:productId` | ✓ | Update quantity or remove an item |
| `POST` | `/orders` | ✓ | Place an order from the cart |
| `GET` | `/orders`, `/orders/:id` | ✓ | List or get your own orders |

## Getting started

```bash
# 1. Database (new databases only: schema.sql deletes existing tables)
mysql -u root -p -e "CREATE DATABASE senture"
mysql -u root -p senture < backend/database/schema.sql

# 2. Backend (port 3001)
cd backend
cat > .env <<EOF
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=senture
JWT_SECRET=change-me
EOF
npm install
npm run db:seed   # starter products
npm run dev

# 3. Frontend (port 3000), in a second terminal from the project root
cd frontend && npm install && npm start
```

To make an account an admin, run this in MySQL:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Run the frontend tests with `npm test` in `frontend/`.

## Roadmap

See [implementation.md](implementation.md) for the full status.

- [x] Admin-only guard on product write routes
- [x] Orders API and order history
- [ ] Payment gateway integration
- [ ] Reviews API, search and admin page
- [ ] Deployment

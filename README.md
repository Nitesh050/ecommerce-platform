# Senture Perfumes — E-commerce Platform

A full-stack perfume storefront: a React frontend on top of an Express REST API backed by MySQL, with JWT authentication and a per-user server-side cart.

## Features

- **Auth**: signup and login with bcrypt-hashed passwords; JWT-protected routes (`/auth/me`, `/cart/*`)
- **Products**: CRUD API over a relational catalog with stock tracking
- **Cart**: persisted per user in the database, with one row per user and product enforced by a unique key
- **Checkout flow**: order summary page (payment gateway integration is not built yet)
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
| `POST` / `PUT` / `DELETE` | `/products[/:id]` | | Manage products |
| `GET` / `POST` | `/cart` | ✓ | View cart or add an item |
| `PUT` / `DELETE` | `/cart/:productId` | ✓ | Update quantity or remove an item |

## Getting started

```bash
# 1. Database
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
npm install && npx nodemon index.js

# 3. Frontend (port 3000)
cd ../frontend && npm install && npm start
```

## Roadmap

- [ ] Orders API (the schema is already in place)
- [ ] Payment gateway integration
- [ ] Admin-only guard on product write routes

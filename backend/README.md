# Backend

Express 5 REST API backed by MySQL. See the [main README](../README.md) for setup and the list of routes.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API on port 3001 and restart on changes. Set `PORT` to change the port. |
| `npm test` | Run the API tests. They need a [test database](#tests). |
| `npm run db:seed` | Add the starter products. Safe to run again. |
| `npm run db:add-role` | Upgrade an older database: add user roles. Run once. |
| `npm run db:add-delivery` | Upgrade an older database: add delivery details to orders. Run once. |
| `npm run db:add-ratings` | Upgrade an older database: add ratings to reviews. Run once. |
| `npm run db:add-categories` | Upgrade an older database: add product categories. Run once. |

New databases created from `database/schema.sql` don't need the upgrade scripts.

## Settings

These go in `backend/.env`. Never commit that file.

| Name | Required | Purpose |
|---|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Yes | Database connection |
| `DB_PORT` | No | Database port. Default: 3306 |
| `JWT_SECRET` | Yes | Signs logins. At least 32 random characters |
| `PORT` | No | API port. Default: 3001 |
| `CORS_ORIGINS` | In production | Addresses of the sites that may call the API, separated by commas. Without it, any `localhost` port is allowed during development |
| `TRUSTED_PROXIES` | On most hosting services | Number of proxies in front of the API. Default: 0. If it is too low, all visitors share one login limit |

Set `NODE_ENV=production` on the live server.

## Login and signup limits

| Action | Limit |
|---|---|
| Wrong passwords for one account | 5 in 15 minutes from one address |
| Wrong passwords for any account | 30 in 15 minutes from one address |
| New accounts | 10 in an hour from one address |
| Signup attempts | 30 in 15 minutes from one address |

The counts are kept in memory, so restarting the API resets them. Running several copies of the API would need a shared store.

## Tests

The tests **delete all data** in the database they use, so they only run against one whose name ends in `_test`. With Docker, you can use a temporary MySQL:

```bash
docker run -d --rm --name senture-test-db -e MYSQL_ROOT_PASSWORD=test-only \
  -e MYSQL_DATABASE=senture_test -p 127.0.0.1:3399:3306 mysql:9.6

# wait about 20 seconds for MySQL to start, then:
DB_HOST=127.0.0.1 DB_PORT=3399 DB_USER=root DB_PASSWORD=test-only \
  TEST_DB_NAME=senture_test npm test

docker stop senture-test-db   # also removes it
```

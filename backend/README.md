# Backend

Express 5 REST API backed by MySQL. See the [main README](../README.md) for setup and the list of routes.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API on port 3001 and restart on changes. Set `PORT` to change the port. |
| `npm run db:seed` | Add the starter products. Safe to run again. |
| `npm run db:add-role` | Upgrade an older database: add user roles. Run once. |
| `npm run db:add-delivery` | Upgrade an older database: add delivery details to orders. Run once. |
| `npm run db:add-ratings` | Upgrade an older database: add ratings to reviews. Run once. |
| `npm run db:add-categories` | Upgrade an older database: add product categories. Run once. |

New databases created from `database/schema.sql` don't need the upgrade scripts.

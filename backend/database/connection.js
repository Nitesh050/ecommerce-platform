// Connection settings from .env, shared by the API, the SQL scripts and the tests.
const host = process.env.DB_HOST || 'localhost';

module.exports = {
  host,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Without this, logging in fails after MySQL restarts. It is only safe when the
  // connection stays on this computer, so a remote database needs TLS instead.
  allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(host),
};

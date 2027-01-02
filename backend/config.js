require('dotenv').config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production';

// Anyone who can guess this secret can log in as any user, including an admin.
const jwtSecret = process.env.JWT_SECRET || '';
if (jwtSecret.length < 32) {
  throw new Error(
    'JWT_SECRET in backend/.env must be at least 32 characters. Create one with: ' +
      'node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
  );
}

// Sites whose pages may call this API, separated by commas.
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
if (isProduction && allowedOrigins.length === 0) {
  throw new Error('Set CORS_ORIGINS to the address of the shop, e.g. https://www.example.com');
}

// During development, any port on this computer is allowed.
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

module.exports = {
  jwtSecret,
  corsOrigins: allowedOrigins.length > 0 ? allowedOrigins : LOCAL_ORIGIN,
  // How many proxies sit in front of the API. Needed on most hosting services,
  // otherwise every visitor seems to share one address and one login limit.
  trustedProxies: Number.parseInt(process.env.TRUSTED_PROXIES, 10) || 0,
};

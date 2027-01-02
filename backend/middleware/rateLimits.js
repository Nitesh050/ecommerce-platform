const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const MINUTE = 60 * 1000;

const createLimit = (options) =>
  rateLimit({ standardHeaders: 'draft-8', legacyHeaders: false, ...options });

const tooManyLogins = { error: 'Too many failed logins. Please try again in 15 minutes.' };

// Stops someone guessing the password of one account. Counted per address as
// well, so an attacker can't lock the real owner out.
const loginPerAccount = createLimit({
  windowMs: 15 * MINUTE,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase()}`,
  message: tooManyLogins,
});

// Stops someone trying common passwords across many accounts.
const loginPerAddress = createLimit({
  windowMs: 15 * MINUTE,
  limit: 30,
  skipSuccessfulRequests: true,
  message: tooManyLogins,
});

const signupPerAddress = createLimit({
  windowMs: 60 * MINUTE,
  limit: 10,
  skipFailedRequests: true,
  message: { error: 'Too many new accounts. Please try again in an hour.' },
});

// Failed signups reveal which emails have accounts, so these are limited too.
const signupAttemptsPerAddress = createLimit({
  windowMs: 15 * MINUTE,
  limit: 30,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
});

module.exports = {
  loginLimits: [loginPerAddress, loginPerAccount],
  signupLimits: [signupAttemptsPerAddress, signupPerAddress],
};

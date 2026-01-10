import rateLimit from "express-rate-limit";
export const normalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300,
});
export const crudLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
});
export const cpuHeavyLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
});
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});
export const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});

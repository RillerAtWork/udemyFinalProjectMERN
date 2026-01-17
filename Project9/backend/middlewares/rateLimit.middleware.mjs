import rateLimit from "express-rate-limit";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6000,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});

export const normalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});
export const crudLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});
export const cpuHeavyLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});
export const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});
export const refreshRateLimiter = rateLimit({
  windowMs: 1000,
  max: 1,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了，請稍等一秒",
    });
  },
});

export const fuzzLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: "Too many 404 attempts, get out of here hacker!",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    res.status(429).json({
      code: AUTH_ERROR_CODE.TOO_MANY_REQUESTS,
      message: "操作太快了",
    });
  },
});

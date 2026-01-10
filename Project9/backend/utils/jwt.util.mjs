import { SignJWT, jwtVerify } from "jose";
import { JWT_CONFIG } from "../config/jwt.config.mjs";

export const signAccessToken = async (payload) =>
  new SignJWT(payload)
    .setProtectedHeader({ alg: JWT_CONFIG.accessAlg })
    .setExpirationTime(JWT_CONFIG.accessExpiresIn)
    .sign(JWT_CONFIG.accessSecret);

export const signRefreshToken = async (payload) =>
  new SignJWT(payload)
    .setProtectedHeader({ alg: JWT_CONFIG.refreshAlg })
    .setExpirationTime(JWT_CONFIG.refreshExpiresIn)
    .sign(JWT_CONFIG.refreshSecret);

export const verifyAccessToken = async (token) =>
  jwtVerify(token, JWT_CONFIG.accessSecret);
export const verifyRefreshToken = async (token) =>
  jwtVerify(token, JWT_CONFIG.refreshSecret);

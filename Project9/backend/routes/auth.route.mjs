import express from "express";
import { refreshTokenAuthGuard } from "../middlewares/auth/refreshSecurity.middleware.mjs";
import * as localAuthController from "../controllers/localAuth.controller.mjs";
import * as refreshTokenController from "../controllers/refreshToken.controller.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("auth processing...");
  next();
});

router.get("/testAPI", (req, res, next) => {
  return res.send("testAPI here");
});

router.post("/register", localAuthController.localRegister);

router.post("/login", localAuthController.localLogin);

router.post(
  "/refresh",
  refreshTokenAuthGuard,
  refreshTokenController.issueTokens,
);

router.post("/logout", localAuthController.allLogout);

router.use((req, res, next) => {
  next(new AuthError("Auth API not found", 404, AUTH_ERROR_CODE.INVALID_PATH));
});

router.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .json({ message: err.message, code: err.code });
  return res.status(500).json({ message: err.message });
});

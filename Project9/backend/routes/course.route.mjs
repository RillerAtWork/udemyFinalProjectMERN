import express from "express";
import { jwtAuth } from "../middlewares/auth/accessJwtAuth.middleware.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("course processing...");
  next();
});

router.get("/testCourseAPI", jwtAuth, (req, res, next) => {
  return res.send("Course testAPI here. \n" + JSON.stringify(req.user));
});

router.use((req, res, next) => {
  next(
    new AuthError("Course API not found", 404, AUTH_ERROR_CODE.INVALID_PATH)
  );
});

router.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .json({ message: err.message, error: err });
  return res.status(500).json({ error: err });
});

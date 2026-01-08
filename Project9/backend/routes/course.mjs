import express from "express";
import { AppError } from "../errors/appErrorHandler.mjs";
import { jwtAuth } from "../middlewares/jwtAuthMiddleware.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("course processing...");
  next();
});

router.get("/testCourseAPI", jwtAuth, (req, res, next) => {
  return res.send("testAPI here");
});

import express from "express";
import { jwtAuth } from "../middlewares/auth/accessJwtAuth.middleware.mjs";
import * as courseController from "../controllers/course.controller.mjs";
import * as rateLimiter from "../middlewares/rateLimit.middleware.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("course processing...");
  next();
});

router.get("/", rateLimiter.crudLimiter, courseController.getAllCourses);

router.get(
  "/me",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.getCoursesByUser,
);

router.get(
  "/available",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.getCourseAvailable,
);

router.get(
  "/search",
  rateLimiter.crudLimiter,
  courseController.searchCourseByName,
);

router.get("/:_id", rateLimiter.crudLimiter, courseController.getCourseById);

router.post(
  "/",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.createCourse,
);

router.post(
  "/enroll/:_id",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.enrollCourse,
);

router.post(
  "/drop/:_id",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.dropCourse,
);

router.patch(
  "/:_id",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.editCourse,
);

router.delete(
  "/:_id",
  rateLimiter.crudLimiter,
  jwtAuth,
  courseController.deleteCourse,
);

router.use(rateLimiter.fuzzLimiter, (req, res, next) => {
  next(
    new AuthError("Course API not found", 404, AUTH_ERROR_CODE.INVALID_PATH),
  );
});

router.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .json({ message: err.message, code: err.code });
  return res.status(500).json({ message: err.message });
});

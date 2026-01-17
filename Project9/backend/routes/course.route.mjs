import express from "express";
import { jwtAuth } from "../middlewares/auth/accessJwtAuth.middleware.mjs";
import * as courseController from "../controllers/course.controller.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("course processing...");
  next();
});

router.get("/", courseController.getAllCourses);

router.get("/me", jwtAuth, courseController.getCoursesByUser);

router.get("/available", jwtAuth, courseController.getCourseAvailable);

router.get("/search", courseController.searchCourseByName);

router.get("/:_id", courseController.getCourseById);

router.post("/", jwtAuth, courseController.createCourse);

router.post("/enroll/:_id", jwtAuth, courseController.enrollCourse);

router.post("/drop/:_id", jwtAuth, courseController.dropCourse);

router.patch("/:_id", jwtAuth, courseController.editCourse);

router.delete("/:_id", jwtAuth, courseController.deleteCourse);

router.use((req, res, next) => {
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

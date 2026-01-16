import express from "express";
import mongoose from "mongoose";
import { jwtAuth } from "../middlewares/auth/accessJwtAuth.middleware.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
import { zodValidator } from "../validators/zod.validator.mjs";
import { Models } from "../models/index.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("course processing...");
  next();
});

router.get("/", async (req, res, next) => {
  const foundCourses = await Models.courses
    .find({})
    .populate("instructor", ["userName", "userEmail"]);
  console.log(foundCourses);
  return res.json(foundCourses);
});

router.get("/me", jwtAuth, async (req, res, next) => {
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN
      )
    );
  }
  const foundUser = await Models.users.findById(req.user.sub);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    return next(
      new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND)
    );
  }
  if (foundUser.isInstructor()) {
    const myCourses = await Models.courses.find({
      instructor: foundUser._id,
    });
    const myEnrolledCourses = await Models.courses.find({
      students: foundUser._id,
    });
    return res.json({ myCourses, myEnrolledCourses });
  }
  if (foundUser.isStudent()) {
    const myEnrolledCourses = await Models.courses.find({
      students: foundUser._id,
    });
    return res.json({ myEnrolledCourses });
  }
});

router.get("/:_id", async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS)
    );
  }

  const foundCourse = await Models.courses
    .findById(req.params._id)
    .populate("instructor", ["userName", "userEmail"]);
  console.log(foundCourse);
  return res.json(foundCourse);
});

router.post("/", jwtAuth, async (req, res, next) => {
  console.log(req.user);
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN
      )
    );
  }
  const foundUser = await Models.users.findById(req.user.sub);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    return next(
      new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND)
    );
  }
  if (!foundUser.isInstructor()) {
    return next(
      new AuthError("You must be an instrutor to create a course"),
      403,
      AUTH_ERROR_CODE.USER_PERMITION_DENY
    );
  }

  const data = (({ title, description, price }) => ({
    title: title?.trim(),
    description: description?.trim(),
    price: Number(price),
  }))(req.body);
  const dataChecked = zodValidator.course(data);

  if (!dataChecked.success)
    return next(
      new AuthError(
        zodValidator.prettifyError(dataChecked.error),
        400,
        AUTH_ERROR_CODE.INVALID_DATA
      )
    );
  const newCourse = new Models.courses({
    ...dataChecked.data,
    instructor: foundUser._id,
  });
  const savedResult = await newCourse.save();
  console.log(savedResult);
  return res.json(savedResult);
});

router.patch("/:_id", jwtAuth, async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS)
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN
      )
    );
  }
  const foundUser = await Models.users.findById(req.user.sub);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    return next(
      new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND)
    );
  }
  if (!foundUser.isInstructor()) {
    return next(
      new AuthError(
        "You must be an instrutor to modify a course",
        403,
        AUTH_ERROR_CODE.USER_PERMITION_DENY
      )
    );
  }

  const foundCourse = await Models.courses.findById(req.params._id);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    return next(
      new AuthError("course not found", 404, AUTH_ERROR_CODE.COURSE_NOT_FOUND)
    );
  }
  if (!foundCourse.instructor.equals(foundUser._id)) {
    return next(
      new AuthError(
        "course not matched the instructor",
        403,
        AUTH_ERROR_CODE.COURSE_NOT_MATCHED
      )
    );
  }
  const data = (({ title, description, price }) => ({
    title: (title ?? foundCourse.title).trim(),
    description: (description ?? foundCourse.description).trim(),
    price: Number.isFinite(Number(price)) ? Number(price) : foundCourse.price,
  }))(req.body);
  const dataChecked = zodValidator.course(data);
  if (!dataChecked.success)
    return next(
      new AuthError(
        zodValidator.prettifyError(dataChecked.error),
        400,
        AUTH_ERROR_CODE.INVALID_DATA
      )
    );
  const updatedResult = await foundCourse.updateOne(
    { $set: dataChecked.data },
    { runValidators: true }
  );
  res.json(updatedResult);
});

router.delete("/:_id", jwtAuth, async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS)
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN
      )
    );
  }
  const foundUser = await Models.users.findById(req.user.sub);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    return next(
      new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND)
    );
  }
  if (!foundUser.isInstructor()) {
    return next(
      new AuthError(
        "You must be an instrutor to delete a course",
        403,
        AUTH_ERROR_CODE.USER_PERMITION_DENY
      )
    );
  }

  const foundCourse = await Models.courses.findById(req.params._id);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    return next(
      new AuthError("course not found", 404, AUTH_ERROR_CODE.COURSE_NOT_FOUND)
    );
  }
  if (!foundCourse.instructor.equals(foundUser._id)) {
    return next(
      new AuthError(
        "course not matched the instructor",
        403,
        AUTH_ERROR_CODE.COURSE_NOT_MATCHED
      )
    );
  }

  const deleteResult = await foundCourse.deleteOne();
  res.json(deleteResult);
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

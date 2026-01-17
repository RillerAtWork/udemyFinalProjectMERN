import mongoose from "mongoose";
import { zodValidator } from "../validators/zod.schema.mjs";
import { Models } from "../models/index.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";

export const getAllCourses = async () => {
  return await Models.courses
    .find({})
    .populate("instructor", ["userName", "userEmail"]);
};
export const getCoursesByUser = async (userId) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }
  if (foundUser.isInstructor()) {
    const myCourses = await Models.courses.find({
      instructor: foundUser._id,
    });
    const myEnrolledCourses = await Models.courses.find({
      students: foundUser._id,
    });
    return { myCourses, myEnrolledCourses };
  }
  if (foundUser.isStudent()) {
    const myEnrolledCourses = await Models.courses.find({
      students: foundUser._id,
    });
    return { myEnrolledCourses };
  }
};

export const getCourseAvailable = async (userId) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }
  return await Models.courses.find({
    students: mongoose.trusted({ $ne: userId }),
  });
};

export const getCourseById = async (courseId) => {
  return await Models.courses
    .findById(courseId)
    .populate("instructor", ["userName", "userEmail"]);
};
export const createCourse = async (userId, data) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }
  if (!foundUser.isInstructor()) {
    throw new AuthError(
      "You must be an instrutor to create a course",
      403,
      AUTH_ERROR_CODE.USER_PERMITION_DENY,
    );
  }

  const dataChecked = zodValidator.course(data);

  if (!dataChecked.success)
    throw new AuthError(
      zodValidator.prettifyError(dataChecked.error),
      400,
      AUTH_ERROR_CODE.INVALID_DATA,
    );
  const newCourse = new Models.courses({
    ...dataChecked.data,
    instructor: foundUser._id,
  });
  return await newCourse.save();
};
export const editCourse = async (userId, courseId, data) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }
  if (!foundUser.isInstructor()) {
    throw new AuthError(
      "You must be an instrutor to modify a course",
      403,
      AUTH_ERROR_CODE.USER_PERMITION_DENY,
    );
  }

  const foundCourse = await Models.courses.findById(courseId);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    throw new AuthError(
      "course not found",
      404,
      AUTH_ERROR_CODE.COURSE_NOT_FOUND,
    );
  }
  if (!foundCourse.instructor.equals(foundUser._id)) {
    throw new AuthError(
      "course not matched the instructor",
      403,
      AUTH_ERROR_CODE.COURSE_NOT_MATCHED,
    );
  }
  const dataChecked = zodValidator.course(data);
  if (!dataChecked.success)
    throw new AuthError(
      zodValidator.prettifyError(dataChecked.error),
      400,
      AUTH_ERROR_CODE.INVALID_DATA,
    );
  const updatedResult = await foundCourse.updateOne(
    mongoose.trusted({ $set: dataChecked.data }),
    { runValidators: true },
  );
  return updatedResult;
};
export const deleteCourse = async (userId, courseId) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }
  if (!foundUser.isInstructor()) {
    throw new AuthError(
      "You must be an instrutor to delete a course",
      403,
      AUTH_ERROR_CODE.USER_PERMITION_DENY,
    );
  }

  const foundCourse = await Models.courses.findById(courseId);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    throw new AuthError(
      "course not found",
      404,
      AUTH_ERROR_CODE.COURSE_NOT_FOUND,
    );
  }
  if (!foundCourse.instructor.equals(foundUser._id)) {
    throw new AuthError(
      "course not matched the instructor",
      403,
      AUTH_ERROR_CODE.COURSE_NOT_MATCHED,
    );
  }
  return foundCourse.deleteOne();
};

export const searchCourseByName = async (q) => {
  return await Models.courses.find({ title: q });
};

export const enrollCourse = async (userId, courseId) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }

  const foundCourse = await Models.courses.findById(courseId);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    throw new AuthError(
      "course not found",
      404,
      AUTH_ERROR_CODE.COURSE_NOT_FOUND,
    );
  }
  const updatedResult = await foundCourse.updateOne(
    mongoose.trusted({ $addToSet: { students: userId } }),
    { runValidators: true },
  );
  return updatedResult;
};

export const dropCourse = async (userId, courseId) => {
  const foundUser = await Models.users.findById(userId);
  if (!foundUser || Object.keys(foundUser).length === 0) {
    throw new AuthError("user not found", 401, AUTH_ERROR_CODE.USER_NOT_FOUND);
  }

  const foundCourse = await Models.courses.findById(courseId);
  if (!foundCourse || Object.keys(foundCourse).length === 0) {
    throw new AuthError(
      "course not found",
      404,
      AUTH_ERROR_CODE.COURSE_NOT_FOUND,
    );
  }
  const updatedResult = await foundCourse.updateOne(
    mongoose.trusted({ $pull: { students: userId } }),
    { runValidators: true },
  );
  return updatedResult;
};

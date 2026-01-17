import mongoose from "mongoose";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
import * as courseService from "../services/course.service.mjs";

export const getAllCourses = async (req, res, next) => {
  try {
    return res.json(await courseService.getAllCourses());
  } catch (err) {
    return next(
      new AuthError(
        "internal server error",
        500,
        AUTH_ERROR_CODE.COURSE_NOT_FOUND,
      ),
    );
  }
};

export const getCoursesByUser = async (req, res, next) => {
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    return res.json(await courseService.getCoursesByUser(req.user.sub));
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const getCourseAvailable = async (req, res, next) => {
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    return res.json(await courseService.getCourseAvailable(req.user.sub));
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const getCourseById = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS),
    );
  }
  try {
    return res.json(await courseService.getCourseById(req.params._id));
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const createCourse = async (req, res, next) => {
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    const savedResult = await courseService.createCourse(
      req.user.sub,
      (({ title, description, price }) => ({
        title: title?.trim(),
        description: description?.trim(),
        price: Number(price),
      }))(req.body),
    );
    return res.json(savedResult);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const editCourse = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS),
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    const updatedResult = await courseService.editCourse(
      req.user.sub,
      req.params._id,
      (({ title, description, price }) => ({
        title: (title ?? foundCourse.title).trim(),
        description: (description ?? foundCourse.description).trim(),
        price: Number.isFinite(Number(price))
          ? Number(price)
          : foundCourse.price,
      }))(req.body),
    );
    res.json(updatedResult);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};
export const deleteCourse = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS),
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    const deleteResult = await courseService.deleteCourse(
      req.user.sub,
      req.params._id,
    );
    res.json(deleteResult);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const searchCourseByName = async (req, res, next) => {
  try {
    return res.json(await courseService.searchCourseByName(req.query.q));
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const enrollCourse = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS),
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    const deleteResult = await courseService.enrollCourse(
      req.user.sub,
      req.params._id,
    );
    res.json(deleteResult);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const dropCourse = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params._id)) {
    return next(
      new AuthError("Invalid course id", 400, AUTH_ERROR_CODE.INVALID_PARAMS),
    );
  }
  if (!req.user || Object.keys(req.user).length === 0) {
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
  try {
    const dropResult = await courseService.dropCourse(
      req.user.sub,
      req.params._id,
    );
    res.json(dropResult);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

import Router from "express";
import { PostModel } from "../modules/postModel.mjs";
import { AppError } from "../modules/appErrorHandler.mjs";
import { authCheck } from "../modules/authCheck.mjs";

export const router = Router();

router.get("/", authCheck, async (req, res, next) => {
  try {
    return res.render("profile", {
      user: req.user,
      posts: await PostModel.find({ author: req.user._id }),
    });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

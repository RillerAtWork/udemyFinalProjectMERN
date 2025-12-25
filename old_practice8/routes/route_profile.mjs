import Router from "express";
import { AppError } from "../modules/appErrorHandler.mjs";

export const router = Router();

const authCheck = (req, res, next) => {
  try {
    if (req.isAuthenticated()) {
      return next();
    }
    return res.redirect("/auth/login");
  } catch (err) {
    return next(AppError.mapError(err));
  }
};

router.get("/", authCheck, async (req, res, next) => {
  try {
    if (typeof req.session.verified === "undefined")
      return res.render("profile", {
        user: req.user,
        verified: req.session.verified,
      });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

router.get("/post", authCheck, async (req, res, next) => {
  try {
    if (typeof req.session.verified === "undefined")
      return res.render("post", {
        user: req.user,
        verified: req.session.verified,
      });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

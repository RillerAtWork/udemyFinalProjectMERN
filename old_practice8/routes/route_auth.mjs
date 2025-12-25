import Router from "express";
import Passport from "passport";
import argon2 from "argon2";
import pLimit from "p-limit";
import validator from "validator";
import { UserModel } from "../modules/userModel.mjs";
import { AppError } from "../modules/appErrorHandler.mjs";

const limitRunProcesses = pLimit(2);
export const router = Router();

router.get("/", async (req, res, next) => {
  try {
    return res.send("OK");
  } catch (err) {
    return next(AppError.mapError(err));
  }
});
router.get("/login", (req, res, next) => {
  try {
    if (typeof req.session.verified === "undefined")
      req.session.verified = false;
    return res.render("login", {
      user: req.user,
      verified: req.session.verified,
    });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

router.post("/login", async (req, res, next) => {
  const userData = (({ userName, userPassword }) => ({
    userName: userName?.trim(),
    userPassword,
  }))(req.body);
  if (!userData.userName || !userData.userPassword) {
    return next(new AppError("使用者或密碼有未填", 400));
  }
  try {
    const dbReply = await UserModel.findOne({ userName: userData.userName });
    if (!dbReply || Object.keys(dbReply).length === 0) {
      return next(new AppError("查無此使用者，請先註冊", 422));
    }
    const isVerified = await argon2.verify(
      dbReply.userPassword,
      userData.userPassword
    );
    if (isVerified) {
      req.session.verified = true;
      req.flash("success_msg", "登入成功");
      return res.redirect("/");
    } else {
      req.session.verified = false;
      req.flash("error_msg", "使用者或密碼錯誤");
      return res.redirect("/auth/login");
    }
  } catch (err) {
    return next(AppError.mapError(err));
  }
});
router.get("/signup", (req, res, next) => {
  try {
    if (typeof req.session.verified === "undefined")
      req.session.verified = false;
    return res.render("signup", {
      user: req.user,
      verified: req.session.verified,
    });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});
router.post("/signup", async (req, res, next) => {
  const userData = (({ userName, userPassword, userEmail }) => ({
    userName,
    userPassword,
    userEmail,
  }))(req.body);
  if (!userData.userName || !userData.userPassword || !userData.userEmail) {
    req.flash("error_msg", "註冊失敗");
    return next(new AppError("有資料沒有填", 400));
  }
  if (userData.userName.length < 6) {
    req.flash("error_msg", "註冊失敗");
    return next(new AppError("使用者名稱需要6個字元以上", 400));
  }
  if (userData.userPassword.length < 8) {
    req.flash("error_msg", "註冊失敗");
    return next(new AppError("密碼需要8個字元以上", 400));
  }
  if (
    !validator.isEmail(userData.userEmail) ||
    !/^[^$\0{}]+$/.test(userData.userEmail)
  ) {
    req.flash("error_msg", "註冊失敗");
    return next(new AppError("Email格式錯誤或包含非法字元", 400));
  }
  try {
    userData.userPassword = await limitRunProcesses(() => {
      return argon2.hash(userData.userPassword, {
        type: argon2.argon2id,
        saltLength: 16,
        hashLength: 32,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 1,
      });
    });
    const newUser = new UserModel(userData);
    const dbReply = await newUser.save();
    req.flash("success_msg", "註冊成功");
    return res.redirect("/auth/signup");
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

router.get("/logout", (req, res, next) => {
  req.session.verified = false;
  req.logOut((err) => {
    if (err && Object.keys(err).length !== 0) {
      return next(AppError.mapError(err));
    }
  });

  return res.redirect("/");
});

router.get(
  "/google",
  Passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
  })
);

router.get(
  "/google/redirect",
  Passport.authenticate("google"),
  (req, res, next) => {
    try {
      return res.redirect("/profile");
    } catch (err) {
      return next(AppError.mapError(err));
    }
  }
);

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
    return res.render("login", {
      user: req.user,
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
    req.flash("error_msg", "使用者或密碼有未填");
    return res.redirect("/auth/login");
  }
  try {
    const dbReply = await UserModel.findOne({ userName: userData.userName });
    if (!dbReply || Object.keys(dbReply).length === 0) {
      req.flash("error_msg", "查無此使用者，請先註冊");
      return res.redirect("/auth/login");
    }
    const isVerified = await argon2.verify(
      dbReply.userPassword,
      userData.userPassword
    );
    if (isVerified) {
      req.session.regenerate((err) => {
        if (err) return next(AppError.mapError(err));
        req.login(dbReply._id, (err) => {
          if (err) return next(AppError.mapError(err));
          req.flash("success_msg", "登入成功");
          return res.redirect("/");
        });
      });
    } else {
      req.flash("error_msg", "使用者或密碼錯誤");
      return res.redirect("/auth/login");
    }
  } catch (err) {
    console.log(err);
    return next(AppError.mapError(err));
  }
});
router.get("/signup", (req, res, next) => {
  try {
    return res.render("signup", {
      user: req.user,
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
    req.flash("error_msg", "註冊失敗，有資料沒有填");
    return res.redirect("/auth/signup");
  }
  if (userData.userName.length < 6) {
    req.flash("error_msg", "註冊失敗，使用者名稱需要6個字元以上");
    return res.redirect("/auth/signup");
  }
  if (userData.userPassword.length < 8) {
    req.flash("error_msg", "註冊失敗，密碼需要8個字元以上");
    return res.redirect("/auth/signup");
  }
  if (
    !validator.isEmail(userData.userEmail) ||
    !/^[^$\0{}]+$/.test(userData.userEmail)
  ) {
    req.flash("error_msg", "註冊失敗，Email格式錯誤或包含非法字元");
    return res.redirect("/auth/signup");
  }
  let isUserExisted = await UserModel.findOne({
    userName: userData.userName,
  });
  if (isUserExisted && Object.keys(isUserExisted).length > 0) {
    req.flash("error_msg", "註冊失敗，使用者名稱註冊過了");
    return res.redirect("/auth/signup");
  }
  isUserExisted = await UserModel.findOne({
    userEmail: userData.userEmail,
  });
  if (isUserExisted && Object.keys(isUserExisted).length > 0) {
    req.flash("error_msg", "註冊失敗，信箱已經被註冊過了");
    return res.redirect("/auth/signup");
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
    if (dbReply._id) req.flash("success_msg", "註冊成功");
    return res.redirect("/auth/signup");
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

router.get("/logout", async (req, res, next) => {
  try {
    await req.logout((err) => {
      console.log("logging out...");
      if (err && Object.keys(err).length !== 0) {
        return next(AppError.mapError(err));
      }
      req.session.destroy(() => {
        res.clearCookie("connect.sid");
        return res.redirect("/");
      });
    });
  } catch (err) {
    return next(AppError.mapError(err));
  }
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
  Passport.authenticate("google", { session: false }),
  async (req, res, next) => {
    try {
      req.session.regenerate((err) => {
        if (err) return next(AppError.mapError(err));
        req.login(req.user, (err) => {
          if (err) return next(AppError.mapError(err));
          return res.redirect("/profile");
        });
      });
    } catch (err) {
      return next(AppError.mapError(err));
    }
  }
);

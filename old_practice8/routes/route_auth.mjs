import Router from "express";
import Passport from "passport";

export const router = Router();

router.get("/", (req, res, next) => {
  return res.send("OK");
});

router.get("/login", (req, res, next) => {
  return res.render("login");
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
    return res.redirect("/");
  }
);

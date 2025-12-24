import Router from "express";

export const router = Router();

const authCheck = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.redirect("/auth/login");
};

router.get("/", authCheck, async (req, res, next) => {
  if (typeof req.session.verified === "undefined")
    return res.render("profile", {
      user: req.user,
      verified: req.session.verified,
    });
});

router.get("/post", authCheck, async (req, res, next) => {
  if (typeof req.session.verified === "undefined")
    return res.render("post", {
      user: req.user,
      verified: req.session.verified,
    });
});

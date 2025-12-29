export const authCheck = (req, res, next) => {
  try {
    if (req.isAuthenticated()) {
      return next();
    }
    return res.redirect("/auth/login");
  } catch (err) {
    return next(AppError.mapError(err));
  }
};

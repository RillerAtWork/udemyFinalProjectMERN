import express from "express";
import mongoose from "mongoose";
import session from "express-session";
import flash from "connect-flash";
import Passport from "passport";
import { AppError } from "./modules/appErrorHandler.mjs";

import "dotenv/config";
import "./config/passport.mjs";

const app = express();

app.set("view engine", "ejs");
app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
    inflate: true,
    limit: "1mb",
    parameterLimit: 5000,
    type: "application/x-www-form-urlencoded",
  })
);
app.use(
  session({
    secret: process.env.SESSIONS_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);
app.use(flash());
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.error = req.flash("error");
  next();
});
app.use(Passport.initialize());
app.use(Passport.session());

import { router as authRouter } from "./routes/route_auth.mjs";
import { router as profileRouter } from "./routes/route_profile.mjs";
app.use("/auth", authRouter);
app.use("/profile", profileRouter);

mongoose.set("sanitizeFilter", true);
import { UserModel } from "./modules/userModel.mjs";
mongoose
  .connect("mongodb://localhost:27017/oAuthDB", { autoIndex: false })
  .then(async () => {
    console.log("connected mongodb.");
    const needSyncIndex = await UserModel.diffIndexes();
    if (
      Object.keys(needSyncIndex.toDrop).length !== 0 &&
      Object.keys(needSyncIndex.toCreate).length !== 0
    ) {
      console.log(await UserModel.syncIndexes());
    }
  })
  .catch((err) => {
    console.log(err);
  });

app.get("/", (req, res, next) => {
  try {
    if (typeof req.session.verified === "undefined")
      req.session.verified = false;
    res.render("index", { user: req.user, verified: req.session.verified });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

app.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .send(
        `${JSON.stringify(err.message)}\ndatails:${JSON.stringify(err.details)}`
      );
  return res.status(500).send(JSON.stringify(err));
});

const server = app.listen(8080, () => console.log("listening on port 8080..."));
server.on("error", () => process.exit(1));

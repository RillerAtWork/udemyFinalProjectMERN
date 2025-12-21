import express from "express";
import mongoose from "mongoose";
import session from "express-session";
import flash from "connect-flash";
import Passport from "passport";
import argon2 from "argon2";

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
app.use(Passport.initialize());
app.use(Passport.session());

import { router as authRouter } from "./routes/route_auth.mjs";
app.use("/auth", authRouter);

mongoose.set("sanitizeFilter", true);
mongoose
  .connect("mongodb://localhost:27017/oAuthDB")
  .then(() => console.log("connected mongodb."))
  .catch((err) => {
    console.log(err);
  });

app.get("/", (req, res, next) => {
  res.render("index");
});

const server = app.listen(8080, () => console.log("listening on port 8080..."));
server.on("error", () => process.exit(1));

import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import session from "express-session";
import flash from "connect-flash";
dotenv.config({ path: "./.env" });

const app = express();
app.use(cookieParser(process.env.COOKIES_SECRET));
app.use(
  session({
    secret: process.env.SESSIONS_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // cuz of localhost
  })
);
app.use(flash());

const verfiedUser = (req, res, next) => {
  if (typeof req.session.verfied !== "undefined") {
    if (req.session.verfied) {
      return next();
    }
  }
  return res.send("請先獲取認證資格");
};

app.get("/", (req, res) => {
  req.flash("message", "歡迎來到首頁");
  return res.send("OK" + req.flash("message"));
});
app.get("/setCookies", (req, res) => {
  res.cookie(
    "yourCookies",
    { items: { a: 123, b: 456, c: 789 } },
    { signed: true }
  );
  return res.send("cookies set.");
});
app.get("/seeCookies", (req, res) => {
  // console.log(req.cookies);
  // return res.send("cookies are: " + JSON.stringify(req.cookies));
  console.log(req.signedCookies.yourCookies);
  return res.send("cookies are: " + JSON.stringify(req.signedCookies));
});
app.get("/seeSession", (req, res) => {
  return res.send(
    "在伺服器中設置的session資料： " + JSON.stringify(req.session)
  );
});
app.get("/getVerfied", (req, res) => {
  req.session.verfied = true;
  return res.send("You get verfied.");
});
app.get("/secret1", (req, res) => {
  if (typeof req.session.verfied !== "undefined") {
    if (req.session.verfied) {
      return res.send("你現在可以看到秘密1了");
    }
  }
  return res.send("請先獲取認證資格");
});
app.get("/secret2", verfiedUser, (req, res) => {
  return res.send("你現在可以看到秘密2了");
});
app.listen(3000, () => console.log("listening on port 3000..."));

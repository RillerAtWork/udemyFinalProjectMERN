import express from "express";
import { router as birdRouter } from "./routes/bird_routes.mjs";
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

app.use("/bird", birdRouter);

async function myMiddleware(req, res, next) {
  try {
    console.log("Running through myMiddleware...");
    return next();
  } catch (err) {
    return next(err);
  }
}

app.get("/", myMiddleware, async (req, res, next) => {
  try {
    console.log("testing error");
  } catch (err) {
    return next(err);
  }
  return res.send("OK");
});

app.get(
  "/arrow",
  async (req, res, next) => {
    console.log("Running through myMiddleware...");
    next();
  },
  async (req, res, next) => {
    try {
      console.log("testing error");
    } catch (err) {
      return next(err);
    }
    return res.send("OK");
  }
);

app.get(
  "/multi",
  [myMiddleware, myMiddleware, myMiddleware],
  async (req, res, next) => {
    try {
      console.log("testing error");
    } catch (err) {
      return next(err);
    }
    res.send("ok");
  }
);

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  return res.send("catched error: " + JSON.stringify(err));
});

app.listen(3000, () => console.log("listening on port 3000..."));

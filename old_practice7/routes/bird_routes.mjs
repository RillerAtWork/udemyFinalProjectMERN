import express from "express";
export const router = express.Router();

async function myMiddleware(req, res, next) {
  try {
    console.log("Running through myMiddleware...");
    return next();
  } catch (err) {
    return next(err);
  }
}

router.get("/", myMiddleware, async (req, res, next) => {
  try {
    console.log("testing error");
  } catch (err) {
    return next(err);
  }
  return res.send("OK bird");
});

router.get(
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
    return res.send("OK bird");
  }
);

router.get(
  "/multi",
  [myMiddleware, myMiddleware, myMiddleware],
  async (req, res, next) => {
    try {
      console.log("testing error");
    } catch (err) {
      return next(err);
    }
    res.send("ok bird");
  }
);

router.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  return res.send("catched bird error: " + JSON.stringify(err));
});

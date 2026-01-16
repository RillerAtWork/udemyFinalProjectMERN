import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { AUTH_ERROR_CODE } from "./errors/errorCodes.mjs";
import { AuthError } from "./errors/appErrorHandler.mjs";

const app = express();

//middlewares
app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
    inflate: true,
    limit: "1mb",
    parameterLimit: 5000,
    type: "application/x-www-form-urlencoded",
  }),
);
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

//DB
mongoose.set("sanitizeFilter", true);
import { Models } from "./models/index.mjs";
mongoose
  .connect(process.env.MONGODB_URL, { autoIndex: false })
  .then(async () => {
    console.log("connected mongodb.");
    for (const M in Models) {
      const needSyncIndex = await Models[M].diffIndexes();
      if (
        Object.keys(needSyncIndex.toDrop).length !== 0 ||
        Object.keys(needSyncIndex.toCreate).length !== 0
      ) {
        console.log(await Models[M].syncIndexes());
      }
    }
  })
  .catch((err) => {
    console.log(err);
  });

//routes
import { Routers } from "./routes/index.mjs";
app.use("/api/user", Routers.auth);
app.use("/api/course", Routers.course);

app.get("/", (req, res, next) => {
  return res.send("123");
});

app.use((req, res, next) => {
  next(new AuthError("Path not found", 404, AUTH_ERROR_CODE.INVALID_PATH));
});

app.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .json({ message: err.message, error: err });
  return res.status(500).json({ error: err });
});

const server = app.listen(8080, () => console.log("listening on port 8080..."));
server.on("error", () => process.exit(1));

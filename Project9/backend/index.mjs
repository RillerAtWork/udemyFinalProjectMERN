import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { AUTH_ERROR_CODE } from "./errors/errorCodes.mjs";
import { AuthError } from "./errors/appErrorHandler.mjs";
import { Models } from "./models/index.mjs";
import { Routers } from "./routes/index.mjs";
import * as rateLimiter from "./middlewares/rateLimit.middleware.mjs";

const app = express();

//middlewares
app.use(rateLimiter.globalLimiter);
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
const connectDB = async () => {
  try {
    mongoose.set("sanitizeFilter", true);

    mongoose.connection.on("connected", () =>
      console.log("Mongoose connected to DB."),
    );
    mongoose.connection.on("error", (err) =>
      console.error(`Mongoose connection error: ${err}`),
    );
    mongoose.connection.on("disconnected", () =>
      console.log("Mongoose disconnected."),
    );

    await mongoose.connect(process.env.MONGODB_URL, {
      autoIndex: false,
      serverSelectionTimeoutMS: 5000,
    });

    for (const M in Models) {
      const needSyncIndex = await Models[M].diffIndexes();
      if (
        Object.keys(needSyncIndex.toDrop).length !== 0 ||
        Object.keys(needSyncIndex.toCreate).length !== 0
      ) {
        await Models[M].syncIndexes();
      }
    }
  } catch (err) {
    console.error("Initial MongoDB connection failed:", err);
  }
};
connectDB();

//routes
app.use("/api/user", Routers.auth);
app.use("/api/course", Routers.course);

app.use(rateLimiter.fuzzLimiter, (req, res, next) => {
  next(new AuthError("Path not found", 404, AUTH_ERROR_CODE.INVALID_PATH));
});

app.use((err, req, res, next) => {
  console.log(err);
  if (err.isOperational)
    return res
      .status(err.statusCode)
      .json({ message: err.message, code: err.code });
  return res.status(500).json({ message: err.message });
});

//server
const PORT = process.env.PORT || 8080;
const server = app.listen(PORT, () =>
  console.log(`Listening on port ${PORT}...`),
);

const gracefulShutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);

  server.close(() => {
    console.log("HTTP server closed.");

    mongoose.connection.close(false).then(() => {
      console.log("MongoDB connection closed.");
      process.exit(0);
    });
  });

  setTimeout(() => {
    console.error(
      "Could not close connections in time, forcefully shutting down",
    );
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

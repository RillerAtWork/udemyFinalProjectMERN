import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";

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
  })
);
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

//DB
mongoose.set("sanitizeFilter", true);
import { Models } from "./models/_index.mjs";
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
import { Routers } from "./routes/_index.mjs";
app.use("/api/user", Routers.auth);
app.use("/api/course", Routers.course);

app.get("/", (req, res, next) => {
  return res.send("123");
});

const server = app.listen(8080, () => console.log("listening on port 8080..."));
server.on("error", () => process.exit(1));

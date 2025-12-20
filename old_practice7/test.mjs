import dotenv from "dotenv";
import express from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import pLimit from "p-limit";
import mongoose from "mongoose";
import argon2 from "argon2";
import validator from "validator";

class AppError extends Error {
  constructor(message, statusCode, details = "") {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
  static mapError(err) {
    if (err.name === "ValidationError") {
      return new AppError(
        "Validation failed",
        422,
        Object.values(err.errors).map((e) => e.message)
      );
    }
    if (err.name === "CastError") {
      return new AppError(`Invalid ${err.path}`, 400);
    }
    if (err.code === 11000) {
      return new AppError("Duplicate value", 409, err.keyValue);
    }
    if (err.name === "MongoServerError") {
      return new AppError("Database error", 500);
    }
    return new AppError("Internal server error", 500);
  }
}

dotenv.config();
const app = express();

//express settings
app.set("view engine", "ejs");
app.set("trust proxy", 1);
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
    cookie: { secure: false }, // cuz of localhost
  })
);

//mongoose settings
mongoose.set("sanitizeFilter", true);
mongoose
  .connect("mongodb://localhost:27017/exampleDB2")
  .then(() => console.log("connected mongodb..."))
  .catch((err) => {
    console.log(err);
    return Promise.reject(err);
  });
const UserSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      minLength: [3, "使用者名稱最短要3字元"],
      maxLength: 256,
      required: [true, "請一定要填使用者名稱"],
      unique: true,
      trim: true,
      match: [/^[a-zA-Z0-9_]+$/, "使用者名稱只能用英文大小寫跟羅馬數字與底線"],
    },
    password: {
      type: String,
      minLength: [8, "密碼最短要8字元"],
      maxLength: 256,
      required: true,
    },
    userEmail: {
      type: String,
      maxLength: 256,
      required: [true, "請一定要填信箱"],
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator(v) {
          return validator.isEmail(v) && /^[^$\0{}]+$/.test(v);
        },
        message: "Email格式錯誤或包含非法字元",
      },
    },
  },
  {
    statics: {
      toDotNotation(obj, withoutArray = true, prefix = "", result = {}) {
        if (
          typeof obj !== "object" ||
          Object.keys(obj).length <= 0 ||
          (Array.isArray(obj) && withoutArray)
        ) {
          return;
        }
        for (const k in obj) {
          if (
            typeof obj[k] === "object" &&
            (!Array.isArray(obj[k]) || withoutArray)
          )
            this.toDotNotation(obj[k], withoutArray, k, result);
          else {
            const path = prefix === "" ? k : `${prefix}.${k}`;
            if (obj[k] !== null && obj[k] !== undefined && obj[k] !== "")
              result[path] = obj[k];
          }
        }
        return result;
      },
      async findAllInCollection(q, lean = false) {
        try {
          return lean
            ? await this.find(q).lean().exec()
            : await this.find(q).exec();
        } catch (err) {
          throw err;
        }
      },
      async findOneInCollection(q, lean = false) {
        try {
          return lean
            ? await this.findOne(q).lean().exec()
            : await this.findOne(q).exec();
        } catch (err) {
          throw err;
        }
      },
      async saveIntoCollection(data) {
        const newObject = new this(data);
        try {
          return await newObject.save();
        } catch (err) {
          throw err;
        }
      },
      async updateOneIntoCollection(q, updateq, option = {}) {
        try {
          return await this.updateOne(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async updateManyIntoCollection(q, updateq, option = {}) {
        try {
          return await this.updateMany(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async findOneAndUpdateIntoCollection(q, updateq, option = {}) {
        try {
          return await this.findOneAndUpdate(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async replaceOneIntoCollection(q, updateq, option = {}) {
        try {
          return await this.replaceOne(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async deleteOneFromCollection(q) {
        try {
          return await this.deleteOne(q).exec();
        } catch (err) {
          throw err;
        }
      },
      async deleteManyFromCollection(q) {
        try {
          return await this.deleteMany(q).exec();
        } catch (err) {
          throw err;
        }
      },
    },
  }
);
const UsersModel = mongoose.model("User", UserSchema, "users");

//custom middlewares and run-time tools
const normalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300,
});
const crudLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
});
const cpuHeavyLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
});
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});
const limitRunProcesses = pLimit(2);

//request-side
app.get("/", normalLimiter, async (req, res, next) => {
  try {
    return res.send("OK");
  } catch (err) {
    return next(err);
  }
});
app.get("/readAll", normalLimiter, async (req, res, next) => {
  try {
    const allowData = (await UsersModel.findAllInCollection({})).map(
      ({ _id, userName, userEmail, password }) => ({
        _id,
        userName,
        userEmail,
        password,
      })
    );
    return res.send("OK\n" + JSON.stringify(allowData));
  } catch (err) {
    return next(err);
  }
});
app.post("/create", crudLimiter, async (req, res, next) => {
  if (!req.body) {
    return next(new AppError("資料全都未填", 400));
  } else {
    const { userName, password, userEmail } = req.body;
    if (!userName || !password || !userEmail)
      return next(new AppError("使用者名稱、信箱或密碼有未填", 400));
    else {
      if (
        (userName && userName.length > 256) ||
        (password && password.length > 256) ||
        (userEmail && userEmail.length > 256)
      ) {
        return next(
          new AppError("使用者名稱、信箱，密碼都必須在256字元以內", 422)
        );
      }
      try {
        const hash = await limitRunProcesses(() => {
          return argon2.hash(password, {
            type: argon2.argon2id,
            saltLength: 16,
            hashLength: 32,
            memoryCost: 65536,
            timeCost: 3,
            parallelism: 1,
          });
        });
        const dbReply = await UsersModel.saveIntoCollection({
          userName,
          password: hash,
          userEmail,
        });
        return res.send(`Created: ${dbReply.userName}\n${dbReply.userEmail}`);
      } catch (err) {
        return next(AppError.mapError(err));
      }
    }
  }
});
app.post("/login", loginLimiter, async (req, res, next) => {
  if (!req.body) {
    return next(new AppError("資料全都未填", 400));
  } else {
    const userName = req.body.userName?.trim();
    const userEmail = req.body.userEmail?.trim();
    const password = req.body.password;

    if (!userName && !userEmail)
      return next(new AppError("請輸入使用者名稱或信箱", 422));
    if (!password) return next(new AppError("請輸入密碼", 422));
    const userData = userName
      ? await UsersModel.findOneInCollection({ userName }, true)
      : await UsersModel.findOneInCollection({ userEmail }, true);
    if (!userData || Object.keys(userData).length === 0) {
      return next(new AppError("查無此使用者", 422));
    } else {
      const isVerified = await argon2.verify(userData.password, password);
      if (isVerified) {
        req.session.verified = true;
        return res.send("您已登入成功");
      }
      return next(new AppError("登入失敗，請檢查使用者名稱或信箱與密碼", 422));
    }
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

//server-side and os-side
const server = app.listen(3000, () => console.log("listening on port 3000..."));
server.on("error", (err) => {
  console.error("Server failed to start:", err.message);
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  console.error(reason);
});
process.on("uncaughtException", (err) => {
  console.error(err);
  process.exit(1);
});

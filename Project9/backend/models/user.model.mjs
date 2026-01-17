import { Schema, model } from "mongoose";
import validator from "validator";
import {
  argon2idHashPlimit,
  argon2idVerifyPlimit,
} from "../utils/limitProcessArgon2Hash.util.mjs";

const UserSchema = new Schema(
  {
    userName: {
      type: String,
      minLength: [3, "使用者名稱最短要3字元"],
      maxLength: 256,
      required: [true, "請一定要填使用者名稱"],
      trim: true,
      match: [/^[a-zA-Z0-9_]+$/, "使用者名稱只能用英文大小寫跟羅馬數字與底線"],
    },
    userPassword: {
      type: String,
      required: [
        function () {
          return this.userName;
        },
        "請一定要填密碼",
      ],
    },
    userEmail: {
      type: String,
      minLength: 6,
      maxLength: 256,
      trim: true,
      lowercase: true,
      required: [true, "請一定要填信箱"],
      validate: {
        validator(v) {
          return validator.isEmail(v) && /^[^$\0{}]+$/.test(v);
        },
        message: "Email格式錯誤或包含非法字元",
      },
    },
    userRole: {
      type: String,
      enum: ["student", "instructor"],
      required: true,
    },
    createdDate: { type: Date, default: Date.now },
    modifiedDate: { type: Date, default: Date.now },
  },
  {
    methods: {
      isStudent() {
        return this.userRole === "student";
      },
      isInstructor() {
        return this.userRole === "instructor";
      },
      async getVerified(password, cb) {
        try {
          return cb(
            null,
            await argon2idVerifyPlimit(this.userPassword, password),
          );
        } catch (err) {
          return cb(err, undefined);
        }
      },
    },
  },
);

UserSchema.index(
  { userName: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userName: { $exists: true, $type: "string" },
    },
  },
);
UserSchema.index(
  { userEmail: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userEmail: { $exists: true, $type: "string" },
    },
  },
);

import { deepRemoveNull } from "../utils/schema.util.mjs";

const updateHooks = [
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "findByIdAndUpdate",
  "replaceOne",
];
UserSchema.pre("save", async function () {
  const cleaned = deepRemoveNull(this.toObject());
  if (this.isNew || this.isModified("userPassword")) {
    cleaned.userPassword = await argon2idHashPlimit(cleaned.userPassword);
  }
  this.$set(cleaned);
});
updateHooks.forEach((hook) => {
  UserSchema.pre(hook, async function () {
    const update = this.getUpdate();
    if (update) {
      update.modifiedDate = Date.now();
      if (this.isNew || this.isModified("userPassword")) {
        update.userPassword = await argon2idHashPlimit(update.userPassword);
      }
      this.setUpdate(deepRemoveNull(update));
    }
  });
});

export const UserModel = model("User", UserSchema, "users");

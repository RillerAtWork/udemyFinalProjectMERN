import { Schema, model } from "mongoose";
import validator from "validator";

const UserSchema = new Schema(
  {
    userName: {
      type: String,
      minLength: [3, "使用者名稱最短要3字元"],
      maxLength: 256,
      required: [true, "請一定要填使用者名稱"],
      unique: true,
      trim: true,
    },
    userPassword: {
      type: String,
      minLength: [8, "密碼最短要8字元"],
      maxLength: 256,
    },
    userEmail: {
      type: String,
      maxLength: 256,
      trim: true,
      lowercase: true,
      validate: {
        validator(v) {
          return validator.isEmail(v) && /^[^$\0{}]+$/.test(v);
        },
        message: "Email格式錯誤或包含非法字元",
      },
    },
    googleResources: {
      displayName: { type: String },
      photos: { type: String },
    },
    date: { type: Date, default: Date.now },
  },
  {
    methods: {},
    statics: {},
  }
);
export const UserModel = model("User", UserSchema, "users");

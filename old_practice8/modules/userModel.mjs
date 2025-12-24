import { Schema, model } from "mongoose";
import validator from "validator";

const AuthProviderEmailSchema = new Schema(
  {
    email: {
      type: String,
      lowercase: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    remainingData: [{ type: Schema.Types.Mixed, default: [] }],
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    userName: {
      type: String,
      minLength: [6, "使用者名稱最短要6字元"],
      maxLength: 256,
      required: [
        function () {
          return !this.authResources.authProviderID;
        },
        "請一定要填使用者名稱",
      ],
      trim: true,
      match: [/^[a-zA-Z0-9_]+$/, "使用者名稱只能用英文大小寫跟羅馬數字與底線"],
    },
    userPassword: {
      type: String,
      minLength: [8, "密碼最短要8字元"],
      maxLength: 256,
      required: [
        function () {
          return this.userName;
        },
        "請一定要填密碼",
      ],
    },
    userEmail: {
      type: String,
      maxLength: 256,
      trim: true,
      lowercase: true,
      required: [
        function () {
          return this.userName;
        },
        "請一定要填信箱",
      ],
      validate: {
        validator(v) {
          return validator.isEmail(v) && /^[^$\0{}]+$/.test(v);
        },
        message: "Email格式錯誤或包含非法字元",
      },
    },
    authResources: {
      authProvider: {
        type: String,
        maxLength: 256,
        required: function () {
          return !this.userName;
        },
      },
      authProviderID: {
        type: String,
        maxLength: 256,
        required: function () {
          return !this.userName;
        },
      },
      authProviderEmails: [{ type: AuthProviderEmailSchema, default: [] }],
      displayName: { type: String },
      photos: { type: String },
    },
    createdDate: { type: Date, default: Date.now },
    modifiedDate: { type: Date, default: Date.now },
  },
  {
    methods: {},
    statics: {},
  }
);

UserSchema.index(
  { userName: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userName: { $exists: true, $type: "string" },
    },
  }
);
UserSchema.index(
  { userEmail: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userEmail: { $exists: true, $type: "string" },
    },
  }
);

UserSchema.index(
  { "authResources.authProvider": 1, "authResources.authProviderID": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "authResources.authProvider": { $exists: true, $type: "string" },
      "authResources.authProviderID": { $exists: true, $type: "string" },
    },
  }
);

function deepRemoveNull(obj) {
  if (Array.isArray(obj)) {
    return obj.map(deepRemoveNull).filter((v) => v !== null && v !== undefined);
  }
  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj)
        .map(([k, v]) => [k, deepRemoveNull(v)])
        .filter(([_, v]) => v !== null && v !== undefined)
    );
  }

  return obj;
}
const updateHooks = [
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "replaceOne",
];
UserSchema.pre("save", async function () {
  const cleaned = deepRemoveNull(this.toObject());
  cleaned.modifiedDate = Date.now();
  this.$set(cleaned);
});
updateHooks.forEach((hook) => {
  UserSchema.pre(hook, async function () {
    const update = this.getUpdate();
    if (update) {
      update.modifiedDate = Date.now();
      this.setUpdate(deepRemoveNull(update));
    }
  });
});

export const UserModel = model("User", UserSchema, "users");

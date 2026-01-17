import { Schema, model } from "mongoose";

const RefreshTokenSchema = new Schema(
  {
    tokenHash: { type: String, maxLength: 1024, required: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    deviceId: { type: String, maxLength: 1024, required: true },
    replacedBy: { type: String, maxLength: 1024 },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

RefreshTokenSchema.index(
  { tokenHash: 1 },
  {
    unique: true,
    partialFilterExpression: {
      tokenHash: { $exists: true, $type: "string" },
    },
  },
);
RefreshTokenSchema.index({ userId: 1, deviceId: 1 });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshTokenModel = model(
  "RefreshToken",
  RefreshTokenSchema,
  "refreshTokens",
);

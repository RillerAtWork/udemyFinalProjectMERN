import crypto from "crypto";

export const getHashed = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

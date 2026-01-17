import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import { Models } from "../models/index.mjs";
import { signAccessToken, signRefreshToken } from "../utils/jwt.util.mjs";
import { getHashed } from "../utils/cryptoHash.util.mjs";

export const issueTokens = async (TokensContent, oldTokenHash = null) => {
  const newAccessToken = await signAccessToken(
    TokensContent.accessTokenPayload,
  );
  const newRefresToken = await signRefreshToken({
    ...TokensContent.refreshTokenPayload,
    jti: uuidv4(),
  });
  const newTokenHash = getHashed(newRefresToken);

  const saveNewRefresToken = new Models.refreshTokens({
    ...TokensContent.saveRefreshTokenData,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    tokenHash: newTokenHash,
  });
  try {
    if (oldTokenHash) {
      await Models.refreshTokens.findOneAndUpdate(
        { tokenHash: oldTokenHash },
        mongoose.trusted({
          $set: {
            replacedBy: newTokenHash,
            revokedAt: new Date(),
          },
        }),
        {
          runValidators: true,
        },
      );
    }
    await saveNewRefresToken.save();
  } catch (err) {
    if (err.code === 11000) console.log("confliction bypass");
    else throw err;
  }

  return { newAccessToken, newRefresToken };
};

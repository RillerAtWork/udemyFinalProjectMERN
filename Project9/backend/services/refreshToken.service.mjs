import { Models } from "../models/index.mjs";
import { signAccessToken, signRefreshToken } from "../utils/jwt.util.mjs";
import { getHashed } from "../utils/cryptoHash.util.mjs";

export const issueTokens = async (TokensContent) => {
  const newAccessToken = await signAccessToken(
    TokensContent.accessTokenPayload,
  );
  const newRefresToken = await signRefreshToken(
    TokensContent.refreshTokenPayload,
  );
  TokensContent.saveRefreshTokenData.expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  );
  TokensContent.saveRefreshTokenData.tokenHash = getHashed(newRefresToken);
  const saveNewRefresToken = new Models.refreshTokens(
    TokensContent.saveRefreshTokenData,
  );
  try {
    await saveNewRefresToken.save();
  } catch (err) {
    if (err.code === 11000) console.log("confliction bypass");
    else throw err;
  }

  return { newAccessToken, newRefresToken };
};

import { Models } from "../models/index.mjs";
import { signAccessToken, signRefreshToken } from "../utils/jwt.util.mjs";
import { getHashed } from "../utils/cryptoHash.util.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
export const issueTokens = async (TokensContent) => {
  try {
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
    await saveNewRefresToken.save();
    return { newAccessToken, newRefresToken };
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(
      new AuthError(
        `refresh token failed: ${err.message}`,
        500,
        AUTH_ERROR_CODE.INTERNAL_SERVER_ERROR,
      ),
    );
  }
};

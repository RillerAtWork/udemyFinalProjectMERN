import { verifyRefreshToken } from "../../utils/jwt.util.mjs";
import { getHashed } from "../../utils/cryptoHash.util.mjs";
import { AUTH_ERROR_CODE } from "../../errors/errorCodes.mjs";
import { AuthError } from "../../errors/appErrorHandler.mjs";
import { Models } from "../../models/index.mjs";
export const refreshTokenAuthGuard = async (req, res, next) => {
  const token = req.cookies.refresh_token;
  if (!token || Object.keys(token).length === 0) {
    return next(
      new AuthError(
        "refresh token not found",
        401,
        AUTH_ERROR_CODE.INVALID_REFRESH_TOKEN,
      ),
    );
  }

  try {
    const { payload } = await verifyRefreshToken(token);
    const tokenHash = getHashed(token);
    console.log("Processing refresh for hash:", tokenHash.substring(0, 5));
    const record = await Models.refreshTokens.findOne({
      tokenHash,
    });
    if (!record || Object.keys(record).length === 0)
      return next(
        new AuthError(
          "Invalid refresh token",
          401,
          AUTH_ERROR_CODE.INVALID_REFRESH_TOKEN,
        ),
      );

    if (record.revokedAt !== null) {
      const timeSinceRevoke = Date.now() - new Date(record.revokedAt).getTime();
      const GRACE_PERIOD = 10000;
      if (timeSinceRevoke <= GRACE_PERIOD) {
        return next(
          new AuthError(
            "Token was just rotated or rotating",
            403,
            AUTH_ERROR_CODE.TOKEN_ROTATED_RECENTLY,
          ),
        );
      }

      await Models.refreshTokens.updateMany(
        {
          userId: record.userId,
          deviceId: record.deviceId,
          revokedAt: null,
        },
        { revokedAt: new Date() },
      );
      return next(
        new AuthError(
          "refresh token reuse detected, please login again",
          401,
          AUTH_ERROR_CODE.INVALID_REFRESH_TOKEN,
        ),
      );
    }
    if (record.expiresAt < new Date()) {
      await Models.refreshTokens.updateOne(
        { _id: record._id },
        { revokedAt: new Date() },
      );
      return next(
        new AuthError(
          "refresh token expired",
          401,
          AUTH_ERROR_CODE.REFRESH_TOKEN_EXPIRED,
        ),
      );
    }
    const foundUser = await Models.users.findById(payload.sub);
    if (!foundUser || Object.keys(foundUser).length === 0)
      return next(
        new AuthError(
          "user already not existed",
          401,
          AUTH_ERROR_CODE.INVALID_REFRESH_TOKEN,
        ),
      );
    const revokeResult = await Models.refreshTokens.updateOne(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() },
    );
    if (revokeResult.matchedCount === 0) {
      return next(
        new AuthError(
          "refresh token already used once",
          401,
          AUTH_ERROR_CODE.INVALID_REFRESH_TOKEN,
        ),
      );
    }
    req.TokensContent = {
      accessTokenPayload: {
        sub: payload.sub,
        name: foundUser.userName,
        email: foundUser.userEmail,
        role: foundUser.userRole,
        deviceId: record.deviceId,
      },
      refreshTokenPayload: {
        sub: payload.sub,
        deviceId: record.deviceId,
      },
      saveRefreshTokenData: {
        userId: payload.sub,
        deviceId: record.deviceId,
      },
    };
    return next();
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

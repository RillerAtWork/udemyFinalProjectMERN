import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
import * as refreshTokenService from "../services/refreshToken.service.mjs";

export const issueTokens = async (req, res, next) => {
  try {
    const { newAccessToken, newRefresToken } =
      await refreshTokenService.issueTokens(
        req.TokensContent,
        req.oldTokenHash,
      );
    res.cookie("refresh_token", newRefresToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ accessToken: newAccessToken });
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

import * as refreshTokenService from "../services/refreshToken.service.mjs";
export const issueTokens = async (req, res, next) => {
  try {
    const { newAccessToken, newRefresToken } =
      await refreshTokenService.issueTokens(req.TokensContent);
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
      new AuthError(`refresh token failed: ${err.message}`, 401, err.code),
    );
  }
};

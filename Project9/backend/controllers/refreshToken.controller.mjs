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
    });
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(
      new AuthError(`refresh token failed: ${err.message}`, 401, err.code)
    );
  }
};

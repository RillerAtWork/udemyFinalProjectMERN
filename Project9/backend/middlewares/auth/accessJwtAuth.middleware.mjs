import { verifyAccessToken } from "../../utils/jwt.util.mjs";
import { AUTH_ERROR_CODE } from "../../errors/errorCodes.mjs";
import { AuthError } from "../../errors/appErrorHandler.mjs";

export const jwtAuth = async (req, res, next) => {
  const auth = req.get("authorization");
  if (!auth)
    return next(
      new AuthError(
        "access token not found",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );

  const [type, token] = auth.split(" ");
  if (type !== "Bearer" || !token)
    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );

  try {
    const { payload } = await verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err) {
    console.log(err.code);
    if (err.code === "ERR_JWT_EXPIRED")
      return next(
        new AuthError(
          "access token expired",
          401,
          AUTH_ERROR_CODE.ACCESS_TOKEN_EXPIRED,
        ),
      );

    return next(
      new AuthError(
        "Invalid access token",
        401,
        AUTH_ERROR_CODE.INVALID_ACCESS_TOKEN,
      ),
    );
  }
};

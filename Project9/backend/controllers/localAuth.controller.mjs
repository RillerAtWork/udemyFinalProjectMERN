import { zodValidator } from "../validators/zod.validator.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
import * as localAuthService from "../services/localAuth.service.mjs";

export const localRegister = async (req, res, next) => {
  try {
    const data = (({ userName, userEmail, userPassword, userRole }) => ({
      userName: userName.trim(),
      userEmail: userEmail.trim().toLowerCase(),
      userPassword,
      userRole,
    }))(req.body);
    const dataChecked = zodValidator.register(data);
    if (!dataChecked.success)
      return next(
        new AuthError(
          zodValidator.prettifyError(dataChecked.error),
          400,
          AUTH_ERROR_CODE.INVALID_DATA
        )
      );
    if (await localAuthService.localRegister(dataChecked))
      return res.send("ok");
    return next(
      new AuthError(
        "internal server error",
        500,
        AUTH_ERROR_CODE.INTERNAL_SERVER_ERROR
      )
    );
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const localLogin = async (req, res, next) => {
  try {
    const token = req.cookies.refresh_token;
    const userAgent = req.get("user-agent") ?? "Unknown Device";
    const data = (({ userEmail, userPassword }) => ({
      userEmail: userEmail.trim().toLowerCase(),
      userPassword,
    }))(req.body);
    const dataChecked = zodValidator.login(data);

    if (!dataChecked.success)
      return next(
        new AuthError(
          zodValidator.prettifyError(dataChecked.error),
          400,
          AUTH_ERROR_CODE.INVALID_DATA
        )
      );
    const { accessToken, refreshToken } = await localAuthService.localLogin(
      token,
      userAgent,
      dataChecked
    );

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ accessToken });
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(err.message, 500, err.code));
  }
};

export const allLogout = async (req, res, next) => {
  try {
    const token = req.cookies.refresh_token;
    if (token) await localAuthService.allLogout(token);

    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.sendStatus(204);
  } catch (err) {
    if (err.isOperational) {
      return next(new AuthError(err.message, err.statusCode, err.code));
    }
    return next(new AuthError(`logout failed: ${err.message}`, 401, err.code));
  }
};

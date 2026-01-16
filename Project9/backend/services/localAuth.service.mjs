import { Models } from "../models/index.mjs";
import { AUTH_ERROR_CODE } from "../errors/errorCodes.mjs";
import { AuthError } from "../errors/appErrorHandler.mjs";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.util.mjs";
import { getHashed } from "../utils/cryptoHash.util.mjs";

export const localRegister = async (dataChecked) => {
  try {
    let foundUser = await Models.users.findOne({
      userEmail: dataChecked.data.userEmail,
    });

    if (foundUser && Object.keys(foundUser).length > 0)
      throw new AuthError(
        "信箱已被註冊過了",
        401,
        AUTH_ERROR_CODE.EMAIL_ALREADY_EXSITS
      );

    foundUser = await Models.users.findOne({
      userName: dataChecked.data.userName,
    });
    if (foundUser && Object.keys(foundUser).length > 0)
      throw new AuthError(
        "使用者名稱已被註冊過了",
        401,
        AUTH_ERROR_CODE.USER_ALREADY_EXSITS
      );

    const newUser = new Models.users(dataChecked.data);

    foundUser = await newUser.save();
    console.log(foundUser);
    return true;
  } catch (err) {
    throw err;
  }
};

export const localLogin = async (token, userAgent, dataChecked) => {
  try {
    const foundUser = await Models.users.findOne({
      userEmail: dataChecked.data.userEmail,
    });
    console.log(foundUser);
    if (!foundUser || Object.keys(foundUser).length === 0)
      throw new AuthError("查無此信箱", 401, AUTH_ERROR_CODE.EMAIL_NOT_FOUND);

    return await foundUser.getVerified(
      dataChecked.data.userPassword,
      async (err, isVerified) => {
        if (err) throw ModelMapError.mapError(err);
        if (!isVerified)
          throw new AuthError(
            "帳號或密碼輸入錯誤",
            401,
            AUTH_ERROR_CODE.INVALID_CREDENTIALS
          );
        if (token) {
          const { payload } = await verifyRefreshToken(token);
          console.log(payload);
          const record = await Models.refreshTokens.findOne({
            tokenHash: getHashed(token),
            revokedAt: null,
          });
          if (
            record &&
            foundUser._id.equals(record.userId) &&
            payload.deviceId === record.deviceId
          )
            throw new AuthError(
              "您已經登入過了",
              409,
              AUTH_ERROR_CODE.ALREADY_LOGGED_IN
            );
          else
            console.log(
              await Models.refreshTokens.updateOne(
                { tokenHash: getHashed(token) },
                { revokedAt: new Date() }
              )
            );
        }

        const deviceId = getHashed(userAgent + foundUser.userEmail);
        const accessToken = await signAccessToken({
          sub: foundUser._id.toString(),
          name: foundUser.userName,
          email: foundUser.userEmail,
          role: foundUser.userRole,
          deviceId,
        });
        const refreshToken = await signRefreshToken({
          sub: foundUser._id.toString(),
          deviceId,
        });
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const saveNewRefresToken = new Models.refreshTokens({
          tokenHash: getHashed(refreshToken),
          userId: foundUser._id.toString(),
          deviceId,
          expiresAt,
        });
        await saveNewRefresToken.save();
        return { accessToken, refreshToken };
      }
    );
  } catch (err) {
    throw err;
  }
};

export const allLogout = async (token) => {
  try {
    console.log(
      await Models.refreshTokens.updateOne(
        { tokenHash: getHashed(token) },
        { revokedAt: new Date() }
      )
    );
  } catch (err) {
    throw err;
  }
};

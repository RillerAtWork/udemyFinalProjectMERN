import express from "express";
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from "../utils/jwtTools.mjs";
import { getHashed } from "../utils/cryptoHash.mjs";
import { zodValidator } from "../validators/zodValidator.mjs";
import { AppError } from "../errors/appErrorHandler.mjs";
import { Models } from "../models/index.mjs";
export const router = express.Router();

router.use((req, res, next) => {
  console.log("auth processing...");
  next();
});

router.get("/testAPI", (req, res) => {
  return res.send("testAPI here");
});

router.post("/register", async (req, res, next) => {
  const data = (({ userName, userEmail, userPassword, userRole }) => ({
    userName: userName.trim(),
    userEmail: userEmail.trim().toLowerCase(),
    userPassword,
    userRole,
  }))(req.body);
  const dataChecked = zodValidator.register(data);
  if (!dataChecked.success)
    return res
      .status(400)
      .json({ errors: zodValidator.prettifyError(dataChecked.error) });

  let foundUser = await Models.users.findOne({
    userEmail: dataChecked.data.userEmail,
  });
  if (foundUser && Object.keys(foundUser).length > 0)
    return next(new AppError("信箱已被註冊過了", 401));
  foundUser = await Models.users.findOne({
    userName: dataChecked.data.userName,
  });
  if (foundUser && Object.keys(foundUser).length > 0)
    return next(new AppError("使用者已被註冊過了", 401));

  const newUser = new Models.users(dataChecked.data);
  foundUser = await newUser.save();
  console.log(foundUser);
  return res.send("ok");
});

router.post("/login", async (req, res, next) => {
  const token = req.cookies.refresh_token;
  const data = (({ userEmail, userPassword }) => ({
    userEmail: userEmail.trim().toLowerCase(),
    userPassword,
  }))(req.body);
  const dataChecked = zodValidator.login(data);

  if (!dataChecked.success)
    return res
      .status(400)
      .json({ errors: zodValidator.prettifyError(dataChecked.error) });

  const foundUser = await Models.users.findOne({
    userEmail: dataChecked.data.userEmail,
  });
  if (!foundUser || Object.keys(foundUser).length === 0)
    return next(new AppError("查無此信箱", 401));

  foundUser.getVerified(
    dataChecked.data.userPassword,
    async (err, isVerified) => {
      if (err) return next(AppError.mapError(err));
      if (!isVerified) return next(new AppError("帳號或密碼輸入錯誤", 401));

      const deviceId = getHashed(
        (req.get("user-agent") ?? "Unknown Device") + foundUser.userEmail
      );
      if (token) {
        const { payload } = await verifyToken(token);
        const record = await Models.refreshTokens.findOne({
          tokenHash: getHashed(token),
          revokedAt: null,
        });
        if (
          record &&
          payload.sub === record.userId.toString() &&
          payload.deviceId === record.deviceId
        )
          return res.status(409).json({ message: "您已經登入過了" });
      }

      const access_token = await signAccessToken({
        sub: foundUser._id.toString(),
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
      const savedData = await saveNewRefresToken.save();
      console.log(savedData);

      res.cookie("refresh_token", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
      });

      res.json({ access_token });
    }
  );
});

router.post("/refresh", async (req, res, next) => {
  const token = req.cookies.refresh_token;
  if (!token) {
    return res.status(401).json({ message: "沒有refresh token." });
  }

  try {
    const { payload } = await verifyToken(token);
    const tokenHash = getHashed(token);

    const record = await Models.refreshTokens.findOne({
      tokenHash,
      revokedAt: null,
    });
    if (!record)
      return res
        .status(401)
        .json({ message: "refresh token not found or revoked." });
    if (record.expiresAt < new Date()) {
      await Models.refreshTokens.updateOne(
        { _id: record._id },
        { revokedAt: new Date() }
      );
      return res.status(401).json({ message: "refresh token expired." });
    }
    if (record.deviceId !== deviceId) {
      await Models.refreshTokens.updateOne(
        { _id: record._id },
        { revokedAt: new Date() }
      );
      return res
        .status(401)
        .json({ message: "device changed, need to login again" });
    }

    const foundUser = await Models.users.findOne({ _id: payload.sub });
    if (!foundUser)
      return res.status(401).json({ message: "user already not existed." });
    const deviceId = getHashed(
      (req.get("user-agent") ?? "Unknown Device") + foundUser.userEmail
    );
    await Models.refreshTokens.updateOne(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() }
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const newAccessToken = await signAccessToken({
      sub: payload.sub,
      email: foundUser.userEmail,
      role: foundUser.userRole,
      deviceId: record.deviceId,
    });
    const newRefresToken = await signRefreshToken({
      sub: foundUser._id.toString(),
      deviceId: record.deviceId,
    });
    const saveNewRefresToken = new Models.refreshTokens({
      tokenHash: getHashed(newRefresToken),
      userId: foundUser._id.toString(),
      deviceId: record.deviceId,
      expiresAt,
    });
    const savedData = await saveNewRefresToken.save();
    console.log(savedData);

    res.cookie("refresh_token", newRefresToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
    });

    res.json({ accessToken: newAccessToken });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

router.post("/logout", async (req, res) => {
  const token = req.cookies.refresh_token;
  if (token) {
    await Models.refreshTokens.updateOne(
      { tokenHash: getHashed(token) },
      { revokedAt: new Date() }
    );
  }

  res.clearCookie("refresh_token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  });

  res.sendStatus(204);
});

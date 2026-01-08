import { verifyToken } from "../utils/jwtTools.mjs";

export const jwtAuth = async (req, res, next) => {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const auth = req.get("authorization");
  if (!auth) return res.status(401).json({ code: "INVALID_ACCESS_TOKEN" });
  const [type, token] = auth.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ code: "INVALID_ACCESS_TOKEN" });
  }
  try {
    const { payload } = await verifyToken(token, secret);
    req.user = payload;
    next();
  } catch (err) {
    if (err.code === "ERR_JWT_EXPIRED") {
      return res.status(401).json({
        code: "ACCESS_TOKEN_EXPIRED",
      });
    }

    return res.status(401).json({
      code: "INVALID_ACCESS_TOKEN",
    });
  }
};

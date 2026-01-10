const textEncoder = new TextEncoder();
export const JWT_CONFIG = {
  accessSecret: textEncoder.encode(process.env.JWT_ACCESS_SECRET),
  accessAlg: "HS256",
  accessExpiresIn: "15m",
  refreshSecret: textEncoder.encode(process.env.JWT_REFRESH_SECRET),
  refreshAlg: "HS256",
  refreshExpiresIn: "7d",
};
if (!JWT_CONFIG.accessSecret || !JWT_CONFIG.refreshSecret) {
  throw new Error("JWT env not configured");
}

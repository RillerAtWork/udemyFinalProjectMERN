import pLimit from "p-limit";
import argon2 from "argon2";
const limitRunProcesses = pLimit(2);

export const argon2idHashPlimit = async (password) => {
  const hash = await limitRunProcesses(() => {
    return argon2.hash(password, {
      type: argon2.argon2id,
      saltLength: 16,
      hashLength: 32,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
  });
  return hash;
};

export const argon2idVerifyPlimit = async (dbHash, password) => {
  const verified = await limitRunProcesses(() => {
    return argon2.verify(dbHash, password);
  });
  return verified;
};

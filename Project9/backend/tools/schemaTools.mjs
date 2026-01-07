export const deepRemoveNull = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(deepRemoveNull).filter((v) => v !== null && v !== undefined);
  }
  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj)
        .map(([k, v]) => [k, deepRemoveNull(v)])
        .filter(([_, v]) => v !== null && v !== undefined)
    );
  }

  return obj;
};

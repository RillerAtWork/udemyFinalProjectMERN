export const deepRemoveNull = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(deepRemoveNull).filter((v) => v !== null && v !== undefined);
  }
  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj)
        .map(([k, v]) => [k, deepRemoveNull(v)])
        .filter(([_, v]) => v !== null && v !== undefined),
    );
  }
  return obj;
};

export const toDotNotation = (
  obj,
  withoutArray = true,
  prefix = "",
  result = {},
) => {
  if (
    typeof obj !== "object" ||
    Object.keys(obj).length <= 0 ||
    (Array.isArray(obj) && withoutArray)
  ) {
    return;
  }
  for (const k in obj) {
    if (typeof obj[k] === "object" && (!Array.isArray(obj[k]) || withoutArray))
      this.toDotNotation(obj[k], withoutArray, k, result);
    else {
      const path = prefix === "" ? k : `${prefix}.${k}`;
      if (obj[k] !== null && obj[k] !== undefined && obj[k] !== "")
        result[path] = obj[k];
    }
  }
  return result;
};

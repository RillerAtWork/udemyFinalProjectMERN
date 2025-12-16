let a = {
  d: [1, 2, 3, { as: 123, ge: 1848 }],
  a: 123,
  b: "safag",
  c: { c: [1, 2, 3], a: 2113, b: "jfoijf" },
  e: 148498,
};

function toDotNotation(obj, prefix = "", result = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      toDotNotation(value, path, result);
    } else {
      result[path] = value;
    }
  }
  return result;
}

function toDotNotationNoArray(
  obj,
  withoutArray = true,
  prefix = "",
  result = {}
) {
  if (
    typeof obj !== "object" ||
    Object.keys(obj).length <= 0 ||
    (withoutArray && Array.isArray(obj))
  ) {
    return;
  }
  for (const k in obj) {
    if (typeof obj[k] === "object" && (!Array.isArray(obj[k]) || withoutArray))
      toDotNotationNoArray(obj[k], withoutArray, k, result);
    else {
      const path = prefix === "" ? k : `${prefix}.${k}`;
      result[path] = obj[k];
    }
  }
  return result;
}
console.log(toDotNotationNoArray(a));
console.log(
  JSON.stringify(toDotNotationNoArray(a)) == JSON.stringify(toDotNotation(a))
);

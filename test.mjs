import { verify } from "node:crypto";

async function test() {
  console.log("async start");
  Promise.resolve().then(() => {
    console.log("async end");
  });
  console.log("async end 2");
}

console.log("script start");

test();

Promise.resolve().then(() => {
  console.log("promise then");
});

setTimeout(() => {
  console.log("timeout");
}, 0);

console.log("script end");

const aaa = {
  id: "118165121322066150442",
  displayName: "Zhao Yu Wang",
  name: { familyName: "Wang", givenName: "Zhao Yu" },
  emails: [{ value: "learnforeverandsharing@gmail.com", verified: true }],
  photos: [
    {
      value:
        "https://lh3.googleusercontent.com/a/ACg8ocLWOiPqKgke9eqLeFRjlbEcHfsA7JF6lKkHHiBzBK-Sa_eKkg=s96-c",
    },
  ],
  provider: "google",
  _raw:
    "{\n" +
    '  "sub": "118165121322066150442",\n' +
    '  "name": "Zhao Yu Wang",\n' +
    '  "given_name": "Zhao Yu",\n' +
    '  "family_name": "Wang",\n' +
    '  "picture": "https://lh3.googleusercontent.com/a/ACg8ocLWOiPqKgke9eqLeFRjlbEcHfsA7JF6lKkHHiBzBK-Sa_eKkg\\u003ds96-c",\n' +
    '  "email": "learnforeverandsharing@gmail.com",\n' +
    '  "email_verified": true\n' +
    "}",
  _json: {
    sub: "118165121322066150442",
    name: "Zhao Yu Wang",
    given_name: "Zhao Yu",
    family_name: "Wang",
    picture:
      "https://lh3.googleusercontent.com/a/ACg8ocLWOiPqKgke9eqLeFRjlbEcHfsA7JF6lKkHHiBzBK-Sa_eKkg=s96-c",
    email: "learnforeverandsharing@gmail.com",
    email_verified: true,
  },
};

db.users.findOneAndUpdate(
  { _id: ObjectId("694bad27d51d91a90eac8dd5") },
  {
    $addToSet: {
      "authResources.authProviderEmails": {
        email: "123456789@gmail.com",
        verified: false,
      },
    },
  },
  { runV }
);

import Passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { UserModel } from "../modules/userModel.mjs";

Passport.serializeUser((user_id, next_SessionID) => {
  return next_SessionID(null, user_id);
});
Passport.deserializeUser(async (_id, next_SessionStore) => {
  let allowedData = (await UserModel.findOne({ _id })).toObject();
  delete allowedData.userPassword;
  return next_SessionStore(null, allowedData);
});

Passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
      callbackURL: "http://localhost:8080/auth/google/redirect",
    },
    async function (accessToken, refreshToken, profile, next_Serialize) {
      const resources = (({ id, displayName, emails, photos, provider }) => ({
        id,
        displayName,
        emails: emails.map((item) => {
          let result = {};
          for (const k in item) {
            if (!result.email && typeof item[k] === "string")
              result.email = item[k];
            else if (!result.verified && typeof item[k] === "boolean")
              result.verified = item[k];
            else if (!result.remainingData) {
              result.remainingData = [];
              result.remainingData.push(item[k]);
            } else result.remainingData.push(item[k]);
          }
          return result;
        }),
        photos: photos[0].value,
        provider,
      }))(profile);
      const isUserExisted = await UserModel.findOne({
        "authResources.authProvider": resources.provider,
        "authResources.authProviderID": resources.id,
      });
      if (!isUserExisted || Object.keys(isUserExisted).length === 0) {
        const data = {
          authResources: {
            authProvider: resources.provider,
            authProviderID: resources.id,
            authProviderEmails: resources.emails,
            displayName: resources.displayName,
            photos: resources.photos,
          },
        };
        const newUser = new UserModel(data);
        try {
          const reply = await newUser.save();
          return next_Serialize(null, reply._id);
        } catch (err) {
          throw err;
        }
      } else {
        let isUpdated = false;
        let isUserUpdated;
        if (
          JSON.stringify(isUserExisted.authResources.authProviderEmails) !==
          JSON.stringify(resources.emails)
        ) {
          isUserUpdated = await UserModel.findOneAndUpdate(
            { _id: isUserExisted._id },
            {
              $set: {
                "authResources.authProviderEmails": resources.emails,
              },
            },
            { runValidators: true, new: true }
          );
          isUpdated = true;
        }
        if (isUserExisted.authResources.displayName !== resources.displayName) {
          isUserUpdated = await UserModel.findOneAndUpdate(
            { _id: isUserExisted._id },
            {
              $set: {
                "authResources.displayName": resources.displayName,
              },
            },
            { runValidators: true, new: true }
          );
          isUpdated = true;
        }
        if (isUserExisted.authResources.photos !== resources.photos) {
          isUserUpdated = await UserModel.findOneAndUpdate(
            { _id: isUserExisted._id },
            {
              $set: {
                "authResources.photos": resources.photos,
              },
            },
            { runValidators: true, new: true }
          );
          isUpdated = true;
        }
        if (isUpdated) {
          return next_Serialize(null, isUserUpdated._id);
        } else {
          return next_Serialize(null, isUserExisted._id);
        }
      }
    }
  )
);

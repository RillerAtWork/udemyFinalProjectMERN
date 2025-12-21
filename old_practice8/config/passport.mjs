import Passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { UserModel } from "../modules/userModel.mjs";

Passport.serializeUser((user, done) => {
  console.log("進入序列化");
  console.log(user);
  done(null, user._id);
});

Passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
      callbackURL: "http://localhost:8080/auth/google/redirect",
    },
    async function (accessToken, refreshToken, profile, done) {
      const resources = (({ id, displayName, emails, photos, provider }) => ({
        id,
        displayName,
        emails: emails[0].value,
        photos: photos[0].value,
        provider,
      }))(profile);
      const isUserExisted = await UserModel.findOne({
        userName: `_${resources.provider}@${resources.id}`,
      });
      if (!isUserExisted || Object.keys(isUserExisted).length === 0) {
        const data = {
          userName: `_${resources.provider}@${resources.id}`,
          userEmail: resources.emails,
          googleResources: {
            displayName: resources.displayName,
            photos: resources.photos,
          },
        };
        const newUser = new UserModel(data);
        try {
          const reply = await newUser.save();
          console.log(reply);
          done(null, reply);
        } catch (err) {
          throw err;
        }
      } else {
        console.log("使用者已經註冊過了");
        done(null, isUserExisted);
      }

      return "OK";
    }
  )
);

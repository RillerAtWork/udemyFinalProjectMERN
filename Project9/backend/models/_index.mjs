import { CourseModel } from "./courseModel.mjs";
import { UserModel } from "./userModel.mjs";
import { RefreshTokenModel } from "./refreshTokenModel.mjs";
export const Models = {
  users: UserModel,
  courses: CourseModel,
  refreshTokens: RefreshTokenModel,
};

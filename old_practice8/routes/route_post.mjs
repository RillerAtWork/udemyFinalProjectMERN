import Router from "express";
import { PostModel } from "../modules/postModel.mjs";
import { AppError } from "../modules/appErrorHandler.mjs";
import { authCheck } from "../modules/authCheck.mjs";

export const router = Router();

router.get("/", authCheck, async (req, res, next) => {
  try {
    return res.render("post", {
      user: req.user,
    });
  } catch (err) {
    return next(AppError.mapError(err));
  }
});

router.post("/", authCheck, async (req, res, next) => {
  const postData = {
    author: req.user._id,
    title: req.body.title,
    content: req.body.content,
  };
  const newPost = new PostModel(postData);
  const dbReply = await newPost.save();
  console.log(dbReply);
  req.flash("success_msg", "新建貼文成功");
  return res.redirect("/post");
});

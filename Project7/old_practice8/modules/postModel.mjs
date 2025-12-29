import { Schema, model } from "mongoose";

const PostSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
    },
    title: {
      type: String,
      maxLength: 512,
      required: [true, "請一定要填貼文標題"],
    },
    content: {
      type: String,
      maxLength: 4096,
    },
    createdDate: { type: Date, default: Date.now },
    modifiedDate: { type: Date, default: Date.now },
  },
  {
    methods: {},
    statics: {},
  }
);

import { deepRemoveNull } from "../modules/schemaTools.mjs";

const updateHooks = [
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "replaceOne",
];
PostSchema.pre("save", async function () {
  const cleaned = deepRemoveNull(this.toObject());
  this.$set(cleaned);
});
updateHooks.forEach((hook) => {
  PostSchema.pre(hook, async function () {
    const update = this.getUpdate();
    if (update) {
      update.modifiedDate = Date.now();
      this.setUpdate(deepRemoveNull(update));
    }
  });
});

export const PostModel = model("Post", PostSchema, "posts");

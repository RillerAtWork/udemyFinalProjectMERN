import { Schema, model } from "mongoose";

const CourseSchema = new Schema(
  {
    id: { type: String },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    student: {
      type: [String],
      default: [],
    },
  },
  {}
);

export const CourseModel = model("Course", CourseSchema, "courses");

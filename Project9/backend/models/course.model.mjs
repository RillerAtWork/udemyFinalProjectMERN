import { Schema, model } from "mongoose";

const CourseSchema = new Schema(
  {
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
      required: true,
      ref: "User",
    },
    student: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export const CourseModel = model("Course", CourseSchema, "courses");

import { z } from "zod";

const registerSchema = z.object({
  userName: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_]+$/, {
      error: "userName 只能包含英文、數字與底線",
    })
    .min(3)
    .max(256),
  userPassword: z.string().min(8).max(50),
  userEmail: z.email().trim().toLowerCase().min(6).max(256),
  userRole: z.enum(["student", "instructor"]),
});

const loginSchema = z.object({
  userPassword: z.string().min(8).max(50),
  userEmail: z.email().trim().toLowerCase().min(6).max(256),
});

const courseSchema = z.object({
  title: z.string().trim().min(1).max(50),
  description: z.string().trim().min(0).max(50),
  price: z.number().min(0).max(9999),
});

export const zodValidator = {
  register: (data) => registerSchema.safeParse(data),
  login: (data) => loginSchema.safeParse(data),
  course: (data) => courseSchema.safeParse(data),
  prettifyError: (error) => z.prettifyError(error),
  treeifyError: (error) => z.treeifyError(error),
};

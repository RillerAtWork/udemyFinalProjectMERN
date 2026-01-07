import Joi from "joi";

const registerValidation = (data) => {
  const schema = Joi.object({
    userName: Joi.string()
      .trim()
      .pattern(/^[a-zA-Z0-9_]+$/)
      .min(3)
      .max(256)
      .required(),
    userPassword: Joi.string().min(8).max(50).required(),
    userEmail: Joi.string()
      .trim()
      .lowercase()
      .email()
      .min(6)
      .max(256)
      .required(),
    userRole: Joi.string().required().valid("student", "instructor"),
  });

  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    userPassword: Joi.string().min(8).max(50).required(),
    userEmail: Joi.string()
      .trim()
      .lowercase()
      .email()
      .min(6)
      .max(256)
      .required(),
  });

  return schema.validate(data);
};

const courseValidation = (data) => {
  const schema = Joi.object({
    title: Joi.string().min(6).max(50).required(),
    description: Joi.string().min(6).max(50).required(),
    price: Joi.number().min(0).max(9999).required(),
  });

  return schema.validate(data);
};

export const joiValidator = {
  register: registerValidation,
  login: loginValidation,
  course: courseValidation,
};

import { Request, Response, NextFunction } from "express";
import {
  isValidUserBody,
  isValidUserEmail,
  isValidUserPassword,
} from "../validator/user.validator";
import { UserBody } from "../types/user.types";

export const validateUser = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!isValidUserBody(req.body)) {
    return res.status(400).json({ message: "invalid or missing fields" });
  }

  const user = req.body as UserBody;

  if (!isValidUserEmail(user.email)) {
    return res
      .status(400)
      .json({ message: "email must be a valid email address" });
  }

  if (!isValidUserPassword(user.password)) {
    return res
      .status(400)
      .json({ message: "password must be at least 8 characters" });
  }

  next();
};

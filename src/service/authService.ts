import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findUserByEmail, saveUser } from "../repository/user.repository";
import { UserBody } from "../types/user.types";

export const registerService = async (user: UserBody) => {
  const existingUser = await findUserByEmail(user.email);
  if (existingUser) {
    throw new Error("email already exists");
  }

  const passwordHash = await bcrypt.hash(user.password, 10);
  const savedUser = await saveUser(user.email, passwordHash);

  return { id: savedUser._id.toString(), email: savedUser.email };
};

export const loginService = async (user: UserBody) => {
  const existingUser = await findUserByEmail(user.email);
  if (!existingUser) {
    throw new Error("invalid email or password");
  }

  const isPasswordCorrect = await bcrypt.compare(
    user.password,
    existingUser.passwordHash,
  );
  if (!isPasswordCorrect) {
    throw new Error("invalid email or password");
  }

  const token = jwt.sign(
    { userId: existingUser._id.toString(), email: existingUser.email },
    process.env.JWT_SECRET as string,
    { expiresIn: "1h" },
  );

  return token;
};

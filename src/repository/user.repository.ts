import { UserModel } from "../model/user.model";

export const saveUser = async (email: string, passwordHash: string) => {
  try {
    const doc = new UserModel({ email, passwordHash });
    return await doc.save();
  } catch (error) {
    throw new Error("Error saving user", { cause: error });
  }
};

export const findUserByEmail = async (email: string) => {
  return await UserModel.findOne({ email });
};

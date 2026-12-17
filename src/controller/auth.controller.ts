import { Request, Response } from "express";
import { loginService, registerService } from "../service/authService";
import { UserBody } from "../types/user.types";

export const register = async (req: Request, res: Response) => {
  try {
    const result = await registerService(req.body as UserBody);
    return res.status(201).json({ user: result });
  } catch (error) {
    return res.status(409).json({ message: (error as Error).message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const token = await loginService(req.body as UserBody);
    return res.status(200).json({ token });
  } catch (error) {
    return res.status(401).json({ message: (error as Error).message });
  }
};

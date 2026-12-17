import express from "express";
import { login, register } from "../controller/auth.controller";
import { validateUser } from "../middleware/validateUser.middleware";

export const authRouter = express.Router();
export const registerRouter = express.Router();

authRouter.post("/", validateUser, login);
registerRouter.post("/", validateUser, register);

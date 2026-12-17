import validator from "validator";

export const isValidUserBody = (body: unknown): boolean => {
  if (typeof body !== "object" || body === null) return false;
  const user = body as Record<string, unknown>;
  return typeof user.email === "string" && typeof user.password === "string";
};

export const isValidUserEmail = (email: string): boolean =>
  validator.isEmail(email);

export const isValidUserPassword = (password: string): boolean =>
  password.length >= 8;

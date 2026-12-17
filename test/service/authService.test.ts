import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { loginService, registerService } from "../../src/service/authService";
import {
  findUserByEmail,
  saveUser,
} from "../../src/repository/user.repository";

jest.mock("../../src/repository/user.repository");
jest.mock("bcryptjs");

const mockedFindUserByEmail = jest.mocked(findUserByEmail);
const mockedSaveUser = jest.mocked(saveUser);
const mockedHash = bcrypt.hash as jest.Mock;
const mockedCompare = bcrypt.compare as jest.Mock;

const user = { email: "adam@test.com", password: "Test12345" };

describe("test registerService function", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should hash the password, save the user and return its id and email", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(null);
    mockedHash.mockResolvedValue("hashed-password");
    mockedSaveUser.mockResolvedValue({
      _id: { toString: () => "user1" },
      email: "adam@test.com",
    } as never);

    // When
    const result = await registerService(user);

    // Then
    expect(mockedHash).toHaveBeenCalledWith("Test12345", 10);
    expect(mockedSaveUser).toHaveBeenCalledWith(
      "adam@test.com",
      "hashed-password",
    );
    expect(result).toEqual({ id: "user1", email: "adam@test.com" });
  });

  it("should never save the plain password", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(null);
    mockedHash.mockResolvedValue("hashed-password");
    mockedSaveUser.mockResolvedValue({
      _id: { toString: () => "user1" },
      email: "adam@test.com",
    } as never);

    // When
    await registerService(user);

    // Then
    expect(mockedSaveUser).not.toHaveBeenCalledWith(
      "adam@test.com",
      "Test12345",
    );
  });

  it("should throw when the email already exists", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue({
      email: "adam@test.com",
    } as never);

    // When
    const action = registerService(user);

    // Then
    await expect(action).rejects.toThrow("email already exists");
    expect(mockedSaveUser).not.toHaveBeenCalled();
  });
});

describe("test loginService function", () => {
  const savedUser = {
    _id: { toString: () => "user1" },
    email: "adam@test.com",
    passwordHash: "hashed-password",
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a token with the user id and email when the password is correct", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(savedUser as never);
    mockedCompare.mockResolvedValue(true);

    // When
    const token = await loginService(user);

    // Then
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as jwt.JwtPayload;
    expect(mockedCompare).toHaveBeenCalledWith("Test12345", "hashed-password");
    expect(decoded.userId).toBe("user1");
    expect(decoded.email).toBe("adam@test.com");
  });

  it("should create a token that expires in 1 hour", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(savedUser as never);
    mockedCompare.mockResolvedValue(true);

    // When
    const token = await loginService(user);

    // Then
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as jwt.JwtPayload;
    expect((decoded.exp as number) - (decoded.iat as number)).toBe(3600);
  });

  it("should throw invalid email or password when the user does not exist", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(null);

    // When
    const action = loginService(user);

    // Then
    await expect(action).rejects.toThrow("invalid email or password");
    expect(mockedCompare).not.toHaveBeenCalled();
  });

  it("should throw the same message when the password is wrong", async () => {
    // Given
    mockedFindUserByEmail.mockResolvedValue(savedUser as never);
    mockedCompare.mockResolvedValue(false);

    // When
    const action = loginService(user);

    // Then
    await expect(action).rejects.toThrow("invalid email or password");
  });
});

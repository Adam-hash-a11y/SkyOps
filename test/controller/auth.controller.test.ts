import request from "supertest";
import { app } from "../../app";
import * as authService from "../../src/service/authService";

jest.mock("../../src/service/authService");
jest.mock("../../src/config/database", () => ({ connectDB: jest.fn() }));

const mockedRegisterService = jest.mocked(authService.registerService);
const mockedLoginService = jest.mocked(authService.loginService);

const validBody = { email: "adam@test.com", password: "Test12345" };

describe("POST /api/register", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should register a user and return 201 with the id and email", async () => {
    // Given
    mockedRegisterService.mockResolvedValue({
      id: "user1",
      email: "adam@test.com",
    });

    // When
    const result = await request(app).post("/api/register").send(validBody);

    // Then
    expect(result.status).toBe(201);
    expect(result.body.user).toEqual({ id: "user1", email: "adam@test.com" });
    expect(mockedRegisterService).toHaveBeenCalledWith(validBody);
  });

  it("should return 409 when the email already exists", async () => {
    // Given
    mockedRegisterService.mockRejectedValue(new Error("email already exists"));

    // When
    const result = await request(app).post("/api/register").send(validBody);

    // Then
    expect(result.status).toBe(409);
    expect(result.body.message).toBe("email already exists");
  });

  it("should return 400 when the email is missing", async () => {
    // When
    const result = await request(app)
      .post("/api/register")
      .send({ password: "Test12345" });

    // Then
    expect(result.status).toBe(400);
    expect(result.body.message).toBe("invalid or missing fields");
    expect(mockedRegisterService).not.toHaveBeenCalled();
  });

  it("should return 400 when the email is not valid", async () => {
    // When
    const result = await request(app)
      .post("/api/register")
      .send({ ...validBody, email: "nameexample.com" });

    // Then
    expect(result.status).toBe(400);
    expect(result.body.message).toBe("email must be a valid email address");
    expect(mockedRegisterService).not.toHaveBeenCalled();
  });

  it("should return 400 when the password has less than 8 characters", async () => {
    // When
    const result = await request(app)
      .post("/api/register")
      .send({ ...validBody, password: "1234567" });

    // Then
    expect(result.status).toBe(400);
    expect(result.body.message).toBe("password must be at least 8 characters");
    expect(mockedRegisterService).not.toHaveBeenCalled();
  });
});

describe("POST /api/login", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return 200 with a token when the login works", async () => {
    // Given
    mockedLoginService.mockResolvedValue("abc.def.ghi");

    // When
    const result = await request(app).post("/api/login").send(validBody);

    // Then
    expect(result.status).toBe(200);
    expect(result.body.token).toBe("abc.def.ghi");
    expect(mockedLoginService).toHaveBeenCalledWith(validBody);
  });

  it("should return 401 when the email or the password is wrong", async () => {
    // Given
    mockedLoginService.mockRejectedValue(
      new Error("invalid email or password"),
    );

    // When
    const result = await request(app).post("/api/login").send(validBody);

    // Then
    expect(result.status).toBe(401);
    expect(result.body.message).toBe("invalid email or password");
  });

  it("should return 400 when the body has no password", async () => {
    // When
    const result = await request(app)
      .post("/api/login")
      .send({ email: "adam@test.com" });

    // Then
    expect(result.status).toBe(400);
    expect(mockedLoginService).not.toHaveBeenCalled();
  });

  it("should return 400 when the email is not valid", async () => {
    // When
    const result = await request(app)
      .post("/api/login")
      .send({ ...validBody, email: "nameexample.com" });

    // Then
    expect(result.status).toBe(400);
    expect(mockedLoginService).not.toHaveBeenCalled();
  });
});

describe("GET /api/login", () => {
  it("should return 404 because the old open token route is removed", async () => {
    // When
    const result = await request(app).get("/api/login");

    // Then
    expect(result.status).toBe(404);
  });
});

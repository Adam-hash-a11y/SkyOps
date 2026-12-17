import {
  isValidUserBody,
  isValidUserEmail,
  isValidUserPassword,
} from "../../src/validator/user.validator";

describe("test isValidUserBody validator function", () => {
  it("should return true when email and password are strings", () => {
    // Given
    const body = { email: "adam@test.com", password: "Test12345" };

    // When
    const result = isValidUserBody(body);

    // Then
    expect(result).toBe(true);
  });

  it("should return false when the body is null", () => {
    // When
    const result = isValidUserBody(null);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when the body is not an object", () => {
    // When
    const result = isValidUserBody("adam@test.com");

    // Then
    expect(result).toBe(false);
  });

  it("should return false when the email is missing", () => {
    // Given
    const body = { password: "Test12345" };

    // When
    const result = isValidUserBody(body);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when the password is not a string", () => {
    // Given
    const body = { email: "adam@test.com", password: 12345678 };

    // When
    const result = isValidUserBody(body);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidUserEmail validator function", () => {
  it("should return true for a valid email", () => {
    // When
    const result = isValidUserEmail("adam@test.com");

    // Then
    expect(result).toBe(true);
  });

  it("should return false when there is no @", () => {
    // When
    const result = isValidUserEmail("adamtest.com");

    // Then
    expect(result).toBe(false);
  });

  it("should return false when there is no domain", () => {
    // When
    const result = isValidUserEmail("adam@");

    // Then
    expect(result).toBe(false);
  });

  it("should return false for an empty email", () => {
    // When
    const result = isValidUserEmail("");

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidUserPassword validator function", () => {
  it("should return true for exactly 8 characters", () => {
    // When
    const result = isValidUserPassword("12345678");

    // Then
    expect(result).toBe(true);
  });

  it("should return true for more than 8 characters", () => {
    // When
    const result = isValidUserPassword("Test12345");

    // Then
    expect(result).toBe(true);
  });

  it("should return false for 7 characters", () => {
    // When
    const result = isValidUserPassword("1234567");

    // Then
    expect(result).toBe(false);
  });

  it("should return false for an empty password", () => {
    // When
    const result = isValidUserPassword("");

    // Then
    expect(result).toBe(false);
  });
});

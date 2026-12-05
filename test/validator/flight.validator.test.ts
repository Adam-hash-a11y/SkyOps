/* eslint-disable @typescript-eslint/no-explicit-any */
import { FlightStatus } from "../../src/types/flight.types";
import {
  isValidFlightNumber,
  isValidAirline,
  isValidOriginDestination,
  isValidDepartureArrival,
  isValidStatus,
  isValidSeats,
  isValidIATA,
  isValidQueryParams,
  isValidSortByDepatureTime,
  isValidUpdateFlightBody,
  isValidFlightBody,
} from "../../src/validator/flight.validator";

describe("test isValidFlightNumber validator function", () => {
  it("should return true for valid flight number", () => {
    // Given
    const flightNumber = "SKYOPS-101";

    // When
    const result = isValidFlightNumber(flightNumber);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for a number", () => {
    // Given
    const flightNumber = 123;

    // When
    const result = isValidFlightNumber(flightNumber);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when not starting with SKYOPS-", () => {
    // Given
    const flightNumber = "TUN-101";

    // When
    const result = isValidFlightNumber(flightNumber);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidAirline validator function", () => {
  it("should return true for valid airline name", () => {
    // Given
    const airline = "Lufthansa";

    // When
    const result = isValidAirline(airline);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for a number", () => {
    // Given
    const airline = 1;

    // When
    const result = isValidAirline(airline);

    // Then
    expect(result).toBe(false);
  });

  it("should return false for less than 5 characters", () => {
    // Given
    const airline = "Air";

    // When
    const result = isValidAirline(airline);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidOriginDestination validator", () => {
  it("should return true for valid route", () => {
    // Given
    const route = { origin: "TUN", destination: "FRA" };

    // When
    const result = isValidOriginDestination(route);

    // Then
    expect(result).toBe(true);
  });

  it("should return false when origin equals destination", () => {
    // Given
    const route = { origin: "TUN", destination: "TUN" };

    // When
    const result = isValidOriginDestination(route);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when not uppercase", () => {
    // Given
    const route = { origin: "tun", destination: "FRA" };

    // When
    const result = isValidOriginDestination(route);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when not 3 characters", () => {
    // Given
    const route = { origin: "TUNN", destination: "FRA" };

    // When
    const result = isValidOriginDestination(route);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidDepartureArrival validator function", () => {
  it("should return true when departure is before arrival", () => {
    // Given
    const schedule = {
      departureTime: new Date("2026-06-01T08:00:00"),
      arrivalTime: new Date("2026-06-01T11:00:00"),
    };

    // When
    const result = isValidDepartureArrival(schedule);

    // Then
    expect(result).toBe(true);
  });

  it("should return false when departure is after arrival", () => {
    // Given
    const schedule = {
      departureTime: new Date("2026-06-01T11:00:00"),
      arrivalTime: new Date("2026-06-01T08:00:00"),
    };

    // When
    const result = isValidDepartureArrival(schedule);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when departure equals arrival", () => {
    // Given
    const schedule = {
      departureTime: new Date("2026-06-01T08:00:00"),
      arrivalTime: new Date("2026-06-01T08:00:00"),
    };

    // When
    const result = isValidDepartureArrival(schedule);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidStatus validator function", () => {
  it("should return true for scheduled", () => {
    // Given
    const status = "scheduled";

    // When
    const result = isValidStatus(status);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for invalid status", () => {
    // Given
    const status = "flying";

    // When
    const result = isValidStatus(status as unknown as FlightStatus);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidSeats validator function", () => {
  it("should return true for valid seat counts", () => {
    // Given
    const seats = { firstSeats: 2, businessSeats: 0, economySeats: 3 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(true);
  });

  it("should return true when only one class has seats", () => {
    // Given
    const seats = { firstSeats: 0, businessSeats: 0, economySeats: 500 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(true);
  });

  it("should return false when all counts are 0", () => {
    // Given
    const seats = { firstSeats: 0, businessSeats: 0, economySeats: 0 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when a count is above 500", () => {
    // Given
    const seats = { firstSeats: 0, businessSeats: 0, economySeats: 501 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when a count is negative", () => {
    // Given
    const seats = { firstSeats: 5, businessSeats: 0, economySeats: -1 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when a count is not a whole number", () => {
    // Given
    const seats = { firstSeats: 2.5, businessSeats: 0, economySeats: 3 };

    // When
    const result = isValidSeats(seats);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidIATA validator function", () => {
  it("should return true for valid IATA code", () => {
    // Given
    const code = "TUN";

    // When
    const result = isValidIATA(code);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for lowercase code", () => {
    // Given
    const code = "tun";

    // When
    const result = isValidIATA(code);

    // Then
    expect(result).toBe(false);
  });

  it("should return false for code longer than 3 characters", () => {
    // Given
    const code = "TUNN";

    // When
    const result = isValidIATA(code);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidQueryParams validator function", () => {
  it("should return true for valid query params", () => {
    // Given
    const query = { status: "scheduled", origin: "TUN" };

    // When
    const result = isValidQueryParams(query);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for unknown query param", () => {
    // Given
    const query = { unknown: "value" };

    // When
    const result = isValidQueryParams(query);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidSortByDepartureTime validator function", () => {
  it("should return true for departureTime", () => {
    // Given
    const sortKey = "departureTime";

    // When
    const result = isValidSortByDepatureTime(sortKey);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for invalid sort key", () => {
    // Given
    const sortKey = "flyingTime"  ;

    // When
    const result = isValidSortByDepatureTime(sortKey);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidUpdateFlightBody validator function", () => {
  it("should return true for valid update body", () => {
    // Given
    const body = { status: "delayed" };

    // When
    const result = isValidUpdateFlightBody(body as any);

    // Then
    expect(result).toBe(true);
  });

  it("should return false when flightNumber is in body", () => {
    // Given
    const body = { flightNumber: "SKYOPS-101", status: "delayed" };

    // When
    const result = isValidUpdateFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  it("should return false for unknown key", () => {
    // Given
    const body = { unknown: "value" };

    // When
    const result = isValidUpdateFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when a seat field is in body", () => {
    // Given
    const body = { firstSeats: 5 };

    // When
    const result = isValidUpdateFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });
});

describe("test isValidFlightBody validator function", () => {
  it("should return true for valid flight body", () => {
    // Given
    const body = {
      flightNumber: "SKYOPS-101",
      airline: "Lufthansa",
      route: { origin: "TUN", destination: "FRA" },
      schedule: {
        departureTime: new Date("2026-06-01T08:00:00"),
        arrivalTime: new Date("2026-06-01T11:00:00"),
      },
      status: "scheduled",
      firstSeats: 2,
      businessSeats: 0,
      economySeats: 3,
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(true);
  });

  it("should return false for extra key", () => {
    // Given
    const body = {
      flightNumber: "SKYOPS-101",
      airline: "Lufthansa",
      route: { origin: "TUN", destination: "FRA" },
      schedule: {
        departureTime: new Date("2026-06-01T08:00:00"),
        arrivalTime: new Date("2026-06-01T11:00:00"),
      },
      status: "scheduled",
      firstSeats: 2,
      businessSeats: 0,
      economySeats: 3,
      extra: "field",
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when flightNumber is missing", () => {
    // Given
    const body = {
      airline: "Lufthansa",
      route: { origin: "TUN", destination: "FRA" },
      schedule: {
        departureTime: new Date("2026-06-01T08:00:00"),
        arrivalTime: new Date("2026-06-01T11:00:00"),
      },
      status: "scheduled",
      firstSeats: 2,
      businessSeats: 0,
      economySeats: 3,
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when a seat count is missing", () => {
    // Given
    const body = {
      flightNumber: "SKYOPS-101",
      airline: "Lufthansa",
      route: { origin: "TUN", destination: "FRA" },
      schedule: {
        departureTime: new Date("2026-06-01T08:00:00"),
        arrivalTime: new Date("2026-06-01T11:00:00"),
      },
      status: "scheduled",
      firstSeats: 2,
      economySeats: 3,
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  it("should return false when route is missing", () => {
    // Given
    const body = {
      flightNumber: "SKYOPS-101",
      airline: "Lufthansa",
      schedule: {
        departureTime: new Date("2026-06-01T08:00:00"),
        arrivalTime: new Date("2026-06-01T11:00:00"),
      },
      status: "scheduled",
      firstSeats: 2,
      businessSeats: 0,
      economySeats: 3,
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });

  // NEW
  it("should return false when schedule is missing", () => {
    // Given
    const body = {
      flightNumber: "SKYOPS-101",
      airline: "Lufthansa",
      route: { origin: "TUN", destination: "FRA" },
      status: "scheduled",
      firstSeats: 2,
      businessSeats: 0,
      economySeats: 3,
    };

    // When
    const result = isValidFlightBody(body as any);

    // Then
    expect(result).toBe(false);
  });
});

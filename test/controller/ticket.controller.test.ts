/* eslint-disable @typescript-eslint/no-explicit-any */
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../../app";
import * as ticketService from "../../src/service/ticketService";
import * as flightRepository from "../../src/repository/flight.repository";
import * as passengerRepository from "../../src/repository/passenger.repository";

jest.mock("../../src/service/ticketService");
jest.mock("../../src/repository/flight.repository");
jest.mock("../../src/repository/passenger.repository");
jest.mock("../../src/config/database", () => ({ connectDB: jest.fn() }));

const mockedBookTicket = jest.mocked(ticketService.bookTicketService);
const mockedGetTickets = jest.mocked(ticketService.getTicketsService);
const mockedGetTicketById = jest.mocked(ticketService.getTicketByIdService);
const mockedCancelTicket = jest.mocked(ticketService.cancelTicketService);
const mockedFindFlightById = jest.mocked(flightRepository.findFlightById);
const mockedFindPassengerById = jest.mocked(
  passengerRepository.findPassengerById,
);
const mockedBookBatch = jest.mocked(ticketService.bookBatchService);

const validTicket = {
  flight: "6a19aa7c02eacf3878cca9cd",
  passenger: "6a19aa9702eacf3878cca9ce",
  seatNumber: "C12",
  class: "economy",
};

const mockFlight = {
  economySeats: [{ seat: "C12", availability: true }],
  businessSeats: [],
  firstSeats: [],
};
const token = jwt.sign({}, process.env.JWT_SECRET as string);

describe("POST /api/tickets", () => {
  afterEach(() => jest.clearAllMocks());

  it("should book a ticket and return 201", async () => {
    // Given
    mockedFindPassengerById.mockResolvedValue({} as any);
    mockedFindFlightById.mockResolvedValue(mockFlight as any);
    mockedBookTicket.mockResolvedValue(validTicket as any);

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(validTicket)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(201);
  });

  it("should return 400 for invalid body", async () => {
    // Given
    const badBody = { flight: 123 };

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(badBody)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
  });

  it("should return 400 when the client sends a price", async () => {
    // Given
    const body = { ...validTicket, price: 1 };

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("invalid or missing fields");
  });

  it("should return 400 when the seat letter does not match the class", async () => {
    // Given
    const body = { ...validTicket, seatNumber: "A1" };

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
  });

  it("should return 400 when the seat does not exist in this class", async () => {
    // Given
    mockedFindPassengerById.mockResolvedValue({} as any);
    mockedFindFlightById.mockResolvedValue(mockFlight as any);
    const body = { ...validTicket, seatNumber: "C99" };

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("seat does not exist in this class");
  });

  it("should return 404 when the flight does not exist", async () => {
    // Given
    mockedFindPassengerById.mockResolvedValue({} as any);
    mockedFindFlightById.mockResolvedValue(null);

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(validTicket)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("flight not found");
  });

  it("should return 404 when the passenger does not exist", async () => {
    // Given
    mockedFindPassengerById.mockResolvedValue(null);

    // When
    const res = await request(app)
      .post("/api/tickets")
      .send(validTicket)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("passenger not found");
  });
});

describe("GET /api/tickets", () => {
  it("should return all tickets", async () => {
    // Given
    mockedGetTickets.mockResolvedValue([validTicket] as any);

    // When
    const res = await request(app)
      .get("/api/tickets")
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(200);
    expect(res.body.tickets).toBeDefined();
  });
});

describe("GET /api/tickets/:id", () => {
  it("should return ticket", async () => {
    // Given
    mockedGetTicketById.mockResolvedValue(validTicket as any);

    // When
    const res = await request(app)
      .get("/api/tickets/6a19aac202eacf3878cca9cf")
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(200);
  });

  it("should return 404 when not found", async () => {
    // Given
    mockedGetTicketById.mockResolvedValue(null);

    // When
    const res = await request(app)
      .get("/api/tickets/6a19aac202eacf3878cca9cf")
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/tickets/:id", () => {
  it("should cancel ticket", async () => {
    // Given
    mockedCancelTicket.mockResolvedValue({
      ...validTicket,
      status: "cancelled",
    } as any);

    // When
    const res = await request(app)
      .patch("/api/tickets/6a19aac202eacf3878cca9cf")
      .send({ status: "cancelled" })
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(200);
  });

  it("should return 400 for invalid id", async () => {
    // Given
    const invalidId = "invalid";

    // When
    const res = await request(app)
      .patch(`/api/tickets/${invalidId}`)
      .send({ status: "cancelled" })
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
  });
});

describe("POST /api/tickets/batch", () => {
  afterEach(() => jest.clearAllMocks());

  const validBatch = {
    flight: "6a19aa7c02eacf3878cca9cd",
    tickets: [
      {
        passenger: "6a19aa9702eacf3878cca9ce",
        seatNumber: "A1",
        class: "first",
      },
      {
        passenger: "6a19aa9702eacf3878cca9cf",
        seatNumber: "C1",
        class: "economy",
      },
    ],
  };

  const batchFlight = {
    firstSeats: [{ seat: "A1", availability: true }],
    businessSeats: [],
    economySeats: [{ seat: "C1", availability: true }],
  };

  it("should book a batch and return 201", async () => {
    // Given
    mockedFindFlightById.mockResolvedValue(batchFlight as any);
    mockedFindPassengerById.mockResolvedValue({} as any);
    mockedBookBatch.mockResolvedValue([validBatch.tickets] as any);

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(validBatch)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(201);
    expect(res.body.tickets).toBeDefined();
  });

  it("should return 400 when tickets is missing", async () => {
    // Given
    const body = { flight: validBatch.flight };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("invalid or missing fields");
  });

  it("should return 400 when a ticket has a price", async () => {
    // Given
    const body = {
      flight: validBatch.flight,
      tickets: [{ ...validBatch.tickets[0], price: 900 }],
    };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("invalid or missing fields");
  });

  it("should return 400 when the seat letter does not match the class", async () => {
    // Given
    const body = {
      flight: validBatch.flight,
      tickets: [{ ...validBatch.tickets[0], class: "economy" }],
    };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("economy class seats start with C");
  });

  it("should return 400 when the same seat is twice in the batch", async () => {
    // Given
    const body = {
      flight: validBatch.flight,
      tickets: [
        validBatch.tickets[1],
        { ...validBatch.tickets[1], passenger: "6a19aa9702eacf3878cca9d0" },
      ],
    };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("the same seat cannot be twice in one batch");
  });

  it("should return 400 when the same passenger is twice in the batch", async () => {
    // Given
    const body = {
      flight: validBatch.flight,
      tickets: [
        validBatch.tickets[1],
        { ...validBatch.tickets[1], seatNumber: "C2" },
      ],
    };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe(
      "the same passenger cannot be twice in one batch",
    );
  });

  it("should return 404 when the flight does not exist", async () => {
    // Given
    mockedFindFlightById.mockResolvedValue(null);

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(validBatch)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("flight not found");
  });

  it("should return 404 when a passenger does not exist", async () => {
    // Given
    mockedFindFlightById.mockResolvedValue(batchFlight as any);
    mockedFindPassengerById.mockResolvedValue(null);

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(validBatch)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("passenger not found");
  });

  it("should return 400 when a seat does not exist in this class", async () => {
    // Given
    mockedFindFlightById.mockResolvedValue(batchFlight as any);
    mockedFindPassengerById.mockResolvedValue({} as any);
    const body = {
      flight: validBatch.flight,
      tickets: [{ ...validBatch.tickets[1], seatNumber: "C99" }],
    };

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(body)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("seat does not exist in this class");
  });

  it("should return 409 when the service throws a conflict", async () => {
    // Given
    mockedFindFlightById.mockResolvedValue(batchFlight as any);
    mockedFindPassengerById.mockResolvedValue({} as any);
    mockedBookBatch.mockRejectedValue(
      new Error("seat C1 already booked on this flight"),
    );

    // When
    const res = await request(app)
      .post("/api/tickets/batch")
      .send(validBatch)
      .set("Authorization", `Bearer ${token}`);

    // Then
    expect(res.status).toBe(409);
    expect(res.body.message).toBe("seat C1 already booked on this flight");
  });
});

import { FlightModel } from "../model/flight.model";
import {
  FlightBody,
  FlightStatus,
  SavedFlightBody,
} from "../types/flight.types";

export const saveFlight = async (flight: SavedFlightBody) => {
  try {
    const doc = new FlightModel(flight);
    return await doc.save();
  } catch (error) {
    throw new Error("Error saving flight", { cause: error });
  }
};

export const findFlightById = async (id: string) => {
  return await FlightModel.findById(id);
};

export const findFlightByNumber = async (flightNumber: string) => {
  return await FlightModel.findOne({ flightNumber });
};

export const findFlightsByFilters = async (filters: {
  origin?: string;
  destination?: string;
  status?: FlightStatus;
  sortBy?: string;
}) => {
  const filter: Record<string, string> = {};
  if (filters.origin) {
    filter["route.origin"] = filters.origin.toUpperCase();
  }
  if (filters.destination) {
    filter["route.destination"] = filters.destination.toUpperCase();
  }
  if (filters.status) {
    filter.status = filters.status;
  }

  let sort = {};
  if (filters.sortBy === "departureTime") {
    sort = { "schedule.departureTime": 1 };
  } else if (filters.sortBy === "arrivalTime") {
    sort = { "schedule.arrivalTime": 1 };
  }
  return await FlightModel.find(filter).sort(sort);
};

export const deleteFlightByNumber = async (flightNumber: string) => {
  return await FlightModel.findOneAndDelete({ flightNumber });
};

export const updateFlightByFlightNumber = async (
  flightNumber: string,
  updates: Partial<FlightBody>,
) => {
  return await FlightModel.findOneAndUpdate(
    { flightNumber },
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  );
};

import mongoose from "mongoose";

let connecting: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI as string;

  if (mongoose.connection.readyState === 1) return;

  if (!connecting) {
    connecting = mongoose.connect(uri);
  }

  try {
    await connecting;
    console.log("Connected to MongoDB successfully");
  } catch (err) {
    connecting = null;
    console.error("Connection error:", err);
  }
}

import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./src/Config/.env" });

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () => {
      console.log("DB connected successfully");
    });
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch (error) {
    console.log("error connecting DB", error);
  }
};

export default connectDB;

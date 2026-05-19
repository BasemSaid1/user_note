import dotenv from "dotenv";
import { userRouter, noteRouter } from "./Modules/index.js";
import connectDB from "./DB/connection.js";
import userModel from "./DB/Models/user.model.js";

dotenv.config({ path: "./src/Config/.env" });

export const bootstrap = async (app, express) => {
  app.use(express.json());
  await connectDB();
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/notes", noteRouter);

  app.all("/*dummy", (req, res) => {
    res.status(404).json({
      status: "fail",
      message: "Route not found",
    });
  });
};

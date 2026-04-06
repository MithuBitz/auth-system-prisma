import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import registerUserRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();

//Set up a middleware for cors
app.use(
  cors({
    origin: "http://localhost:4000",
    methods: ["GET", "POST", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1", registerUserRoutes);

export default app;

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import csvRoutes from "./routes/csvRoutes";
import leadRoutes from "./routes/leadRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Increase limit to support large CSV uploads

// Connect to Database
connectDB();

// Routes
app.use("/api", csvRoutes);
app.use("/api/leads", leadRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

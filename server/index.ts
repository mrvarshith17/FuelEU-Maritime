import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { getRoutes, setBaseline } from "./routes/routes";
import { getComparison } from "./routes/comparison";
import { getBanking, bankSurplus, applyBanked } from "./routes/banking";
import { getPools, createPool } from "./routes/pooling";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Fuel EU Compliance API routes
  app.get("/api/routes", getRoutes);
  app.post("/api/routes/:id/baseline", setBaseline);
  app.get("/api/routes/comparison", getComparison);

  app.get("/api/banking/:year", getBanking);
  app.post("/api/banking/:year/bank", bankSurplus);
  app.post("/api/banking/:year/apply", applyBanked);

  app.get("/api/pools", getPools);
  app.post("/api/pools", createPool);

  return app;
}

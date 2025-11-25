import { Request, Response } from "express";
import { RoutesResponse } from "@shared/api";
import { mockRoutes } from "../state";

export const getRoutes = (_req: Request, res: Response<RoutesResponse>) => {
  res.json({ routes: mockRoutes });
};

export const setBaseline = (
  req: Request<{ id: string }>,
  res: Response<{ success: boolean }>
) => {
  const { id } = req.params;

  // Find the route and set it as baseline
  const routeIndex = mockRoutes.findIndex((r) => r.routeId === id);
  if (routeIndex === -1) {
    return res.status(404).json({ success: false });
  }

  // Clear previous baseline
  mockRoutes.forEach((r) => (r.isBaseline = false));

  // Set new baseline
  mockRoutes[routeIndex].isBaseline = true;

  res.json({ success: true });
};

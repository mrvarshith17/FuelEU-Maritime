import { Request, Response } from "express";
import { ComparisonResponse } from "@shared/api";
import { mockRoutes } from "../state";

const TARGET_INTENSITY = 89.3368;

export const getComparison = (
  _req: Request,
  res: Response<ComparisonResponse>
) => {
  // Find the current baseline route
  const baselineRoute = mockRoutes.find((r) => r.isBaseline);

  if (!baselineRoute) {
    return res.status(400).json({
      baseline: mockRoutes[0],
      comparison: [],
      targetIntensity: TARGET_INTENSITY,
    });
  }

  // Generate comparison data for all non-baseline routes
  const comparisonData = mockRoutes
    .filter((r) => !r.isBaseline)
    .map((route) => ({
      routeId: route.routeId,
      vesselType: route.vesselType,
      fuelType: route.fuelType,
      ghgIntensity: route.ghgIntensity,
      percentDifference: (route.ghgIntensity / baselineRoute.ghgIntensity - 1) * 100,
      compliant: route.ghgIntensity <= TARGET_INTENSITY,
    }));

  res.json({
    baseline: baselineRoute,
    comparison: comparisonData,
    targetIntensity: TARGET_INTENSITY,
  });
};

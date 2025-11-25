/**
 * Shared code between client and server
 * Fuel EU Maritime Compliance Dashboard API types
 */

export interface Route {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline?: boolean;
}

export interface ComparisonData {
  routeId: string;
  vesselType: string;
  fuelType: string;
  ghgIntensity: number;
  percentDifference: number;
  compliant: boolean;
}

export interface RoutesResponse {
  routes: Route[];
}

export interface ComparisonResponse {
  baseline: Route;
  comparison: ComparisonData[];
  targetIntensity: number;
}

export interface ComplianceRecord {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number;
}

export interface BankingRecord {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  type: "surplus" | "deficit";
}

export interface BankingResponse {
  cbBefore: number;
  applied: number;
  cbAfter: number;
  records: BankingRecord[];
}

export interface PoolMember {
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface Pool {
  id: string;
  year: number;
  createdAt: string;
  members: PoolMember[];
  sumCbAfter: number;
  isValid: boolean;
}

export interface PoolingResponse {
  pools: Pool[];
}

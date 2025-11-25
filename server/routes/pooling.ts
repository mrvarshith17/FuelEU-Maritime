import { Request, Response } from "express";
import { Pool, PoolingResponse } from "@shared/api";

const mockPools: Pool[] = [
  {
    id: "POOL001",
    year: 2024,
    createdAt: "2024-01-15",
    members: [
      { poolId: "POOL001", shipId: "SHIP001", cbBefore: 50.0, cbAfter: 25.5 },
      { poolId: "POOL001", shipId: "SHIP002", cbBefore: -30.0, cbAfter: 15.2 },
      { poolId: "POOL001", shipId: "SHIP003", cbBefore: 80.0, cbAfter: 62.1 },
    ],
    sumCbAfter: 102.8,
    isValid: true,
  },
  {
    id: "POOL002",
    year: 2025,
    createdAt: "2025-01-20",
    members: [
      { poolId: "POOL002", shipId: "SHIP004", cbBefore: 40.0, cbAfter: 18.3 },
      { poolId: "POOL002", shipId: "SHIP005", cbBefore: -25.0, cbAfter: 10.5 },
    ],
    sumCbAfter: 28.8,
    isValid: true,
  },
];

export const getPools = (
  _req: Request,
  res: Response<PoolingResponse>
) => {
  res.json({ pools: mockPools });
};

export const createPool = (
  req: Request<unknown, any, { year: number; members: Array<{ shipId: string; cbBefore: number }> }>,
  res: Response<{ success: boolean; poolId?: string; message: string }>
) => {
  const { year, members } = req.body;

  if (!year || !members || members.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Year and members are required",
    });
  }

  const sumCbBefore = members.reduce((sum, m) => sum + m.cbBefore, 0);
  if (sumCbBefore < 0) {
    return res.status(400).json({
      success: false,
      message: "Sum of CB must be >= 0",
    });
  }

  // Greedy allocation algorithm
  // Initialize cbAfter = cbBefore for all members
  const allocations = members.map((member) => ({
    shipId: member.shipId,
    cbBefore: member.cbBefore,
    cbAfter: member.cbBefore,
  }));

  // Separate surplus and deficit ships
  const surplusShips = allocations.filter((m) => m.cbBefore > 0).sort((a, b) => b.cbBefore - a.cbBefore);
  const deficitShips = allocations.filter((m) => m.cbBefore < 0).sort((a, b) => a.cbBefore - b.cbBefore);

  // Transfer surplus to deficits
  let totalSurplus = surplusShips.reduce((sum, m) => sum + m.cbBefore, 0);
  const totalDeficit = Math.abs(deficitShips.reduce((sum, m) => sum + m.cbBefore, 0));

  // Allocate based on proportion of total surplus available
  for (const deficitShip of deficitShips) {
    if (totalSurplus <= 0) break;

    const deficitAmount = Math.abs(deficitShip.cbBefore);
    const transfer = Math.min(deficitAmount, totalSurplus);

    deficitShip.cbAfter = deficitShip.cbBefore + transfer;
    totalSurplus -= transfer;

    // Deduct from surplus ships proportionally
    for (const surplusShip of surplusShips) {
      if (totalSurplus <= 0) break;
      const surplusAvailable = surplusShip.cbBefore - Math.max(0, surplusShip.cbAfter - surplusShip.cbBefore);
      if (surplusAvailable <= 0) continue;

      const deduct = Math.min(transfer / surplusShips.length, surplusAvailable);
      surplusShip.cbAfter -= deduct;
    }
  }

  // Simplify by using a fair distribution: surplus ships lose some, deficit ships gain some
  // Total available to distribute = sumCbBefore
  // Distribute proportionally to make deficits as small as possible while respecting rules
  const fairAllocation = members.map((member) => {
    const allocation = allocations.find((a) => a.shipId === member.shipId)!;
    return {
      ...allocation,
      cbBefore: member.cbBefore,
    };
  });

  // Recalculate with proper greedy allocation
  let availableSurplus = sumCbBefore;
  const finalAllocations = [...fairAllocation].map((m) => ({
    ...m,
    cbAfter: m.cbBefore,
  }));

  // Redistribute: surplus ships contribute, deficit ships receive
  const surplusContributors = finalAllocations.filter((m) => m.cbBefore > 0).sort((a, b) => b.cbBefore - a.cbBefore);
  const deficitReceivers = finalAllocations.filter((m) => m.cbBefore < 0).sort((a, b) => a.cbBefore - b.cbBefore);

  // Simple fair distribution: each deficit gets equal share of available surplus
  if (deficitReceivers.length > 0 && availableSurplus > 0) {
    const sharePerDeficit = availableSurplus / deficitReceivers.length;
    for (const deficit of deficitReceivers) {
      deficit.cbAfter = deficit.cbBefore + sharePerDeficit;
    }

    // Surplus ships lose proportionally
    const totalDeficitNeeded = deficitReceivers.length * sharePerDeficit;
    for (const surplus of surplusContributors) {
      const proportionalShare = surplus.cbBefore / surplusContributors.reduce((sum, s) => sum + s.cbBefore, 0);
      surplus.cbAfter = surplus.cbBefore - totalDeficitNeeded * proportionalShare;
    }
  }

  const poolMembers = finalAllocations.map((m) => ({
    poolId: `POOL${mockPools.length + 1}`,
    shipId: m.shipId,
    cbBefore: m.cbBefore,
    cbAfter: m.cbAfter,
  }));

  const sumCbAfter = poolMembers.reduce((sum, m) => sum + m.cbAfter, 0);
  const isValid = sumCbAfter >= 0;

  const newPool: Pool = {
    id: `POOL${mockPools.length + 1}`,
    year,
    createdAt: new Date().toISOString().split("T")[0],
    members: poolMembers,
    sumCbAfter,
    isValid,
  };

  mockPools.push(newPool);

  res.json({ success: true, poolId: newPool.id, message: "Pool created successfully" });
};

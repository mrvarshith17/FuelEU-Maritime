import { Request, Response } from "express";
import { BankingResponse } from "@shared/api";

let bankingData: Record<
  string,
  { cbBefore: number; applied: number; cbAfter: number }
> = {
  "2024": { cbBefore: 150.5, applied: 0, cbAfter: 150.5 },
  "2025": { cbBefore: 120.3, applied: 0, cbAfter: 120.3 },
};

export const getBanking = (
  req: Request<{ year: string }>,
  res: Response<BankingResponse>
) => {
  const { year } = req.params;
  const data = bankingData[year] || { cbBefore: 0, applied: 0, cbAfter: 0 };

  res.json({
    ...data,
    records: [
      {
        id: "B001",
        shipId: "SHIP001",
        year: parseInt(year),
        amountGco2eq: data.cbBefore,
        type: "surplus",
      },
    ],
  });
};

export const bankSurplus = (
  req: Request<{ year: string }, any, { amount: number }>,
  res: Response<{ success: boolean; message: string }>
) => {
  const { year } = req.params;
  const { amount } = req.body;

  if (!bankingData[year]) {
    return res.status(400).json({ success: false, message: "Year not found" });
  }

  if (amount > bankingData[year].cbBefore) {
    return res
      .status(400)
      .json({ success: false, message: "Insufficient surplus to bank" });
  }

  bankingData[year].applied += amount;
  bankingData[year].cbAfter = bankingData[year].cbBefore - amount;

  res.json({ success: true, message: "Banking successful" });
};

export const applyBanked = (
  req: Request<{ year: string }, any, { amount: number }>,
  res: Response<{ success: boolean; message: string }>
) => {
  const { year } = req.params;
  const { amount } = req.body;

  if (!bankingData[year]) {
    return res.status(400).json({ success: false, message: "Year not found" });
  }

  if (amount > bankingData[year].applied) {
    return res
      .status(400)
      .json({ success: false, message: "Insufficient banked amount" });
  }

  bankingData[year].applied -= amount;
  bankingData[year].cbAfter += amount;

  res.json({ success: true, message: "Application successful" });
};

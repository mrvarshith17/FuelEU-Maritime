import { useEffect, useState } from "react";
import { BankingResponse } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function BankingTab() {
  const [year, setYear] = useState("2024");
  const [bankingData, setBankingData] = useState<BankingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bankAmount, setBankAmount] = useState("");
  const [applyAmount, setApplyAmount] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBankingData();
  }, [year]);

  const fetchBankingData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/banking/${year}`);
      const data = await response.json();
      setBankingData(data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch banking data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    if (!bankAmount || isNaN(parseFloat(bankAmount))) {
      setError("Please enter a valid amount");
      return;
    }

    const amount = parseFloat(bankAmount);
    if (bankingData && amount > bankingData.cbBefore) {
      setError("Amount exceeds available surplus");
      return;
    }

    try {
      setProcessing(true);
      const response = await fetch(`/api/banking/${year}/bank`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (response.ok) {
        setBankAmount("");
        await fetchBankingData();
        setError(null);
      } else {
        const data = await response.json();
        setError(data.message || "Failed to bank surplus");
      }
    } catch (err) {
      setError("Error processing request");
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleApply = async () => {
    if (!applyAmount || isNaN(parseFloat(applyAmount))) {
      setError("Please enter a valid amount");
      return;
    }

    const amount = parseFloat(applyAmount);
    if (bankingData && amount > bankingData.applied) {
      setError("Amount exceeds banked amount");
      return;
    }

    try {
      setProcessing(true);
      const response = await fetch(`/api/banking/${year}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (response.ok) {
        setApplyAmount("");
        await fetchBankingData();
        setError(null);
      } else {
        const data = await response.json();
        setError(data.message || "Failed to apply banked surplus");
      }
    } catch (err) {
      setError("Error processing request");
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const chartData = [
    {
      name: "CB Before",
      value: bankingData?.cbBefore || 0,
      category: "Initial",
    },
    {
      name: "Applied",
      value: bankingData?.applied || 0,
      category: "Banked",
    },
    {
      name: "CB After",
      value: bankingData?.cbAfter || 0,
      category: "Final",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Year Selector */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Select Year</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {["2024", "2025"].map((y) => (
              <Button
                key={y}
                onClick={() => setYear(y)}
                variant={year === y ? "default" : "outline"}
                className={
                  year === y
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "border-slate-600 text-slate-300 hover:bg-slate-700"
                }
              >
                {y}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center text-slate-400 py-8">Loading banking data...</div>
      ) : error && bankingData === null ? (
        <div className="text-center text-red-400 py-8">{error}</div>
      ) : bankingData ? (
        <>
          {/* Compliance Balance Summary */}
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white">
                Compliance Balance ({year})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg bg-slate-700 p-4">
                  <p className="text-sm text-slate-400">CB Before</p>
                  <p className="mt-2 text-2xl font-bold text-blue-400">
                    {bankingData.cbBefore.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">gCO₂e</p>
                </div>

                <div className="rounded-lg bg-slate-700 p-4">
                  <p className="text-sm text-slate-400">Applied/Banked</p>
                  <p className="mt-2 text-2xl font-bold text-yellow-400">
                    {bankingData.applied.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">gCO₂e</p>
                </div>

                <div className="rounded-lg bg-slate-700 p-4">
                  <p className="text-sm text-slate-400">CB After</p>
                  <p className="mt-2 text-2xl font-bold text-green-400">
                    {bankingData.cbAfter.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">gCO₂e</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visualization */}
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Balance Evolution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={[
                    { step: "Before", value: bankingData.cbBefore },
                    { step: "After Banking", value: bankingData.cbAfter },
                  ]}
                  margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="step" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    name="Compliance Balance"
                    dot={{ fill: "#3b82f6", r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Banking Actions */}
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Banking Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Bank Surplus */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-white">Bank Positive CB</h3>
                    <Badge className="bg-green-600 hover:bg-green-700">
                      Article 20
                    </Badge>
                  </div>
                  <p className="mb-4 text-sm text-slate-400">
                    Bank positive compliance balance for future years
                  </p>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Amount to bank (gCO₂e)"
                      value={bankAmount}
                      onChange={(e) => setBankAmount(e.target.value)}
                      disabled={processing}
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <Button
                      onClick={handleBank}
                      disabled={processing || !bankAmount}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {processing ? "Processing..." : "Bank"}
                    </Button>
                  </div>
                </div>

                {/* Apply Banked Surplus */}
                <div className="border-t border-slate-700 pt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-white">
                      Apply Banked Surplus
                    </h3>
                    <Badge className="bg-blue-600 hover:bg-blue-700">
                      Deficit Offset
                    </Badge>
                  </div>
                  <p className="mb-4 text-sm text-slate-400">
                    Apply previously banked surplus to current year deficit
                  </p>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Amount to apply (gCO₂e)"
                      value={applyAmount}
                      onChange={(e) => setApplyAmount(e.target.value)}
                      disabled={processing || bankingData.applied === 0}
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <Button
                      onClick={handleApply}
                      disabled={processing || !applyAmount || bankingData.applied === 0}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {processing ? "Processing..." : "Apply"}
                    </Button>
                  </div>
                  {bankingData.applied === 0 && (
                    <p className="mt-2 text-xs text-slate-400">
                      No banked surplus available
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="rounded-lg border border-red-700 bg-red-900/20 p-4 text-red-400">
              {error}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

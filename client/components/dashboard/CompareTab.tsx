import { useEffect, useState } from "react";
import { ComparisonResponse } from "@shared/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

interface CompareTabProps {
  isActive: boolean;
}

export default function CompareTab({ isActive }: CompareTabProps) {
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchComparisonData();
  }, []);

  useEffect(() => {
    if (isActive) {
      fetchComparisonData();
    }
  }, [isActive]);

  const fetchComparisonData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/routes/comparison");
      const comparisonData = await response.json();
      setData(comparisonData);
      setError(null);
    } catch (err) {
      setError("Failed to fetch comparison data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center text-slate-400 py-8">Loading comparison data...</div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center text-red-400 py-8">
        {error || "Failed to load data"}
      </div>
    );
  }

  const chartData = data.comparison.map((comp) => ({
    name: comp.routeId,
    baseline: data.baseline.ghgIntensity,
    comparison: comp.ghgIntensity,
    percentDiff: parseFloat(comp.percentDifference.toFixed(2)),
  }));

  return (
    <div className="space-y-6">
      {/* Baseline Summary */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Baseline Route</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">Route ID</p>
              <p className="mt-1 text-xl font-semibold text-white">
                {data.baseline.routeId}
              </p>
            </div>
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">Vessel Type</p>
              <p className="mt-1 text-xl font-semibold text-white">
                {data.baseline.vesselType}
              </p>
            </div>
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">Fuel Type</p>
              <p className="mt-1 text-xl font-semibold text-white">
                {data.baseline.fuelType}
              </p>
            </div>
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">GHG Intensity</p>
              <p className="mt-1 text-xl font-semibold text-blue-400">
                {data.baseline.ghgIntensity.toFixed(1)} gCO₂e/MJ
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Target Info */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Compliance Target</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">Target Intensity (2025)</p>
              <p className="mt-1 text-xl font-semibold text-green-400">
                {data.targetIntensity.toFixed(4)} gCO₂e/MJ
              </p>
            </div>
            <div className="rounded-lg bg-slate-700 p-4">
              <p className="text-sm text-slate-400">Target: 2% below 91.16</p>
              <p className="mt-2 text-sm text-slate-300">
                Fuel EU Regulation baseline reference value
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Chart - Bar Chart */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">GHG Intensity Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                angle={-45}
                textAnchor="end"
                height={100}
              />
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
              <Bar dataKey="baseline" fill="#3b82f6" name="Baseline (gCO₂e/MJ)" />
              <Bar
                dataKey="comparison"
                fill="#8b5cf6"
                name="Route (gCO₂e/MJ)"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparison Details Table */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Detailed Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="px-4 py-2 text-left text-slate-300">Route</th>
                  <th className="px-4 py-2 text-right text-slate-300">
                    GHG Intensity
                  </th>
                  <th className="px-4 py-2 text-right text-slate-300">
                    % Difference
                  </th>
                  <th className="px-4 py-2 text-center text-slate-300">
                    Compliant
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.comparison.map((comp) => (
                  <tr
                    key={comp.routeId}
                    className="border-b border-slate-700 hover:bg-slate-700/30"
                  >
                    <td className="px-4 py-3 text-slate-300 font-medium">
                      {comp.routeId} ({comp.vesselType})
                    </td>
                    <td className="px-4 py-3 text-right text-white font-semibold">
                      {comp.ghgIntensity.toFixed(1)} gCO₂e/MJ
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        comp.percentDifference < 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {comp.percentDifference > 0 ? "+" : ""}
                      {comp.percentDifference.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-center">
                      {comp.compliant ? (
                        <Badge className="bg-green-600 hover:bg-green-700">
                          ✓ Yes
                        </Badge>
                      ) : (
                        <Badge className="bg-red-600 hover:bg-red-700">
                          ✗ No
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Difference Chart */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Percentage Difference Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                angle={-45}
                textAnchor="end"
                height={100}
              />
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
                dataKey="percentDiff"
                stroke="#8b5cf6"
                name="% Difference vs Baseline"
                dot={{ fill: "#8b5cf6", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

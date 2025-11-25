import { useEffect, useState } from "react";
import { Pool, PoolingResponse } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PoolingTab() {
  const [pools, setPools] = useState<Pool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creatingPool, setCreatingPool] = useState(false);
  const [poolYear, setPoolYear] = useState("2024");
  const [poolMembers, setPoolMembers] = useState<Array<{ shipId: string; cbBefore: number }>>([
    { shipId: "", cbBefore: 0 },
  ]);

  useEffect(() => {
    fetchPools();
  }, []);

  const fetchPools = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/pools");
      const data: PoolingResponse = await response.json();
      setPools(data.pools);
      setError(null);
    } catch (err) {
      setError("Failed to fetch pools");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMemberField = () => {
    setPoolMembers([...poolMembers, { shipId: "", cbBefore: 0 }]);
  };

  const handleRemoveMemberField = (idx: number) => {
    setPoolMembers(poolMembers.filter((_, i) => i !== idx));
  };

  const handleMemberChange = (
    idx: number,
    field: "shipId" | "cbBefore",
    value: string | number
  ) => {
    const updated = [...poolMembers];
    if (field === "shipId") {
      updated[idx].shipId = value as string;
    } else {
      updated[idx].cbBefore = parseFloat(value as string) || 0;
    }
    setPoolMembers(updated);
  };

  const handleCreatePool = async () => {
    if (!poolYear || poolMembers.length === 0) {
      setError("Please select a year and add members");
      return;
    }

    const validMembers = poolMembers.filter((m) => m.shipId.trim());
    if (validMembers.length === 0) {
      setError("Please add at least one member with a valid Ship ID");
      return;
    }

    const sumCB = validMembers.reduce((sum, m) => sum + m.cbBefore, 0);
    if (sumCB < 0) {
      setError("Sum of compliance balances must be >= 0");
      return;
    }

    try {
      setCreatingPool(true);
      const response = await fetch("/api/pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: parseInt(poolYear),
          members: validMembers,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setPoolMembers([{ shipId: "", cbBefore: 0 }]);
        await fetchPools();
        setError(null);
      } else {
        setError(data.message || "Failed to create pool");
      }
    } catch (err) {
      setError("Error creating pool");
      console.error(err);
    } finally {
      setCreatingPool(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Pool Form */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Create New Pool</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Year
              </label>
              <select
                value={poolYear}
                onChange={(e) => setPoolYear(e.target.value)}
                className="w-full rounded-md bg-slate-700 border border-slate-600 px-3 py-2 text-white"
              >
                <option value="2024">2024</option>
                <option value="2025">2025</option>
              </select>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-300">
                  Pool Members
                </label>
                <Button
                  onClick={handleAddMemberField}
                  variant="outline"
                  size="sm"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  + Add Member
                </Button>
              </div>

              <div className="space-y-3">
                {poolMembers.map((member, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input
                      placeholder="Ship ID"
                      value={member.shipId}
                      onChange={(e) =>
                        handleMemberChange(idx, "shipId", e.target.value)
                      }
                      className="flex-1 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <Input
                      type="number"
                      placeholder="CB Before (gCO₂e)"
                      value={member.cbBefore || ""}
                      onChange={(e) =>
                        handleMemberChange(idx, "cbBefore", e.target.value)
                      }
                      className="w-32 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    {poolMembers.length > 1 && (
                      <Button
                        onClick={() => handleRemoveMemberField(idx)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:bg-red-900/20"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-700 bg-red-900/20 p-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleCreatePool}
              disabled={creatingPool}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {creatingPool ? "Creating Pool..." : "Create Pool"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pools List */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Active Pools ({pools.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center text-slate-400 py-8">Loading pools...</div>
          ) : pools.length === 0 ? (
            <div className="text-center text-slate-400 py-8">No pools created yet</div>
          ) : (
            <div className="space-y-4">
              {pools.map((pool) => (
                <div key={pool.id} className="rounded-lg border border-slate-700 p-4">
                  {/* Pool Header */}
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white">{pool.id}</h3>
                      <p className="text-sm text-slate-400">Year: {pool.year}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge
                        className={
                          pool.isValid
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-red-600 hover:bg-red-700"
                        }
                      >
                        {pool.isValid ? "Valid" : "Invalid"}
                      </Badge>
                      <Badge variant="outline" className="border-slate-500">
                        Created: {pool.createdAt}
                      </Badge>
                    </div>
                  </div>

                  {/* Pool Summary */}
                  <div className="mb-4 grid gap-2 md:grid-cols-3">
                    <div className="rounded bg-slate-700 p-2">
                      <p className="text-xs text-slate-400">Members</p>
                      <p className="text-lg font-semibold text-white">
                        {pool.members.length}
                      </p>
                    </div>
                    <div className="rounded bg-slate-700 p-2">
                      <p className="text-xs text-slate-400">Sum CB After</p>
                      <p
                        className={`text-lg font-semibold ${
                          pool.sumCbAfter >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {pool.sumCbAfter.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded bg-slate-700 p-2">
                      <p className="text-xs text-slate-400">Compliance</p>
                      <p
                        className={`text-lg font-semibold ${
                          pool.sumCbAfter >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {pool.sumCbAfter >= 0 ? "OK" : "FAIL"}
                      </p>
                    </div>
                  </div>

                  {/* Members Table */}
                  <div className="border-t border-slate-700 pt-4">
                    <h4 className="mb-3 text-sm font-medium text-slate-300">
                      Members
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-700">
                            <th className="px-2 py-1 text-left text-slate-400">
                              Ship ID
                            </th>
                            <th className="px-2 py-1 text-right text-slate-400">
                              CB Before
                            </th>
                            <th className="px-2 py-1 text-right text-slate-400">
                              CB After
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {pool.members.map((member) => (
                            <tr
                              key={member.shipId}
                              className="border-b border-slate-700/50 hover:bg-slate-700/20"
                            >
                              <td className="px-2 py-2 text-slate-300">
                                {member.shipId}
                              </td>
                              <td
                                className={`px-2 py-2 text-right ${
                                  member.cbBefore >= 0
                                    ? "text-green-400"
                                    : "text-red-400"
                                }`}
                              >
                                {member.cbBefore.toFixed(1)}
                              </td>
                              <td
                                className={`px-2 py-2 text-right font-semibold ${
                                  member.cbAfter >= 0
                                    ? "text-green-400"
                                    : "text-red-400"
                                }`}
                              >
                                {member.cbAfter.toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Pooling Rules (Article 21)</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-300 space-y-2">
          <p>• Sum of adjusted CB must be ≥ 0</p>
          <p>• Deficit ships cannot exit with a worse position</p>
          <p>• Surplus ships cannot exit with a negative position</p>
          <p>• Greedy allocation: sort members by CB, transfer surplus to deficits</p>
          <p>• All members must be part of the pool for the entire year</p>
        </CardContent>
      </Card>
    </div>
  );
}

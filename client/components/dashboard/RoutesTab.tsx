import { useEffect, useState } from "react";
import { Route } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [filteredRoutes, setFilteredRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    vesselType: "",
    fuelType: "",
    year: "",
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [routes, filters]);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/routes");
      const data = await response.json();
      setRoutes(data.routes);
      setError(null);
    } catch (err) {
      setError("Failed to fetch routes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...routes];

    if (filters.vesselType) {
      filtered = filtered.filter((r) =>
        r.vesselType.toLowerCase().includes(filters.vesselType.toLowerCase())
      );
    }

    if (filters.fuelType) {
      filtered = filtered.filter((r) =>
        r.fuelType.toLowerCase().includes(filters.fuelType.toLowerCase())
      );
    }

    if (filters.year) {
      filtered = filtered.filter((r) => r.year.toString() === filters.year);
    }

    setFilteredRoutes(filtered);
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      const response = await fetch(`/api/routes/${routeId}/baseline`, {
        method: "POST",
      });
      if (response.ok) {
        // Update local state
        setRoutes(
          routes.map((r) => ({
            ...r,
            isBaseline: r.routeId === routeId,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to set baseline:", err);
    }
  };

  const handleClearFilter = (filterName: keyof typeof filters) => {
    setFilters({ ...filters, [filterName]: "" });
  };

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Vessel Type
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="Container, Tanker..."
                  value={filters.vesselType}
                  onChange={(e) =>
                    setFilters({ ...filters, vesselType: e.target.value })
                  }
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                />
                {filters.vesselType && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleClearFilter("vesselType")}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </Button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Fuel Type
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="HFO, LNG, MGO..."
                  value={filters.fuelType}
                  onChange={(e) =>
                    setFilters({ ...filters, fuelType: e.target.value })
                  }
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                />
                {filters.fuelType && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleClearFilter("fuelType")}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </Button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Year
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="2024, 2025..."
                  type="text"
                  value={filters.year}
                  onChange={(e) =>
                    setFilters({ ...filters, year: e.target.value })
                  }
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                />
                {filters.year && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleClearFilter("year")}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Routes Table */}
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader>
          <CardTitle className="text-white">
            Routes ({filteredRoutes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center text-slate-400 py-8">Loading...</div>
          ) : error ? (
            <div className="text-center text-red-400 py-8">{error}</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700 hover:bg-slate-700/50">
                    <TableHead className="text-slate-300">Route ID</TableHead>
                    <TableHead className="text-slate-300">
                      Vessel Type
                    </TableHead>
                    <TableHead className="text-slate-300">Fuel Type</TableHead>
                    <TableHead className="text-slate-300">Year</TableHead>
                    <TableHead className="text-slate-300">
                      GHG Intensity
                    </TableHead>
                    <TableHead className="text-slate-300">
                      Fuel Consumption
                    </TableHead>
                    <TableHead className="text-slate-300">
                      Distance (km)
                    </TableHead>
                    <TableHead className="text-slate-300">
                      Total Emissions
                    </TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                    <TableHead className="text-slate-300">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoutes.map((route) => (
                    <TableRow
                      key={route.routeId}
                      className="border-slate-700 hover:bg-slate-700/30"
                    >
                      <TableCell className="font-medium text-white">
                        {route.routeId}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.vesselType}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.fuelType}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.year}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.ghgIntensity.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.fuelConsumption.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.distance.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {route.totalEmissions.toFixed(1)}
                      </TableCell>
                      <TableCell>
                        {route.isBaseline ? (
                          <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                            Baseline
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-slate-500 text-slate-300"
                          >
                            Standard
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {!route.isBaseline && (
                          <Button
                            size="sm"
                            onClick={() => handleSetBaseline(route.routeId)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            Set Baseline
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

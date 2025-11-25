import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RoutesTab from "@/components/dashboard/RoutesTab";
import CompareTab from "@/components/dashboard/CompareTab";
import BankingTab from "@/components/dashboard/BankingTab";
import PoolingTab from "@/components/dashboard/PoolingTab";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("routes");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">
            FuelEU Maritime Dashboard
          </h1>
          <p className="mt-2 text-slate-300">
            Compliance management platform for maritime fuel emissions
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-700 mb-8">
            <TabsTrigger value="routes" className="data-[state=active]:bg-blue-600">
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Routes
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="compare"
              className="data-[state=active]:bg-blue-600"
            >
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                Compare
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="banking"
              className="data-[state=active]:bg-blue-600"
            >
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Banking
              </span>
            </TabsTrigger>
            <TabsTrigger value="pooling" className="data-[state=active]:bg-blue-600">
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z"
                  />
                </svg>
                Pooling
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="routes" className="mt-6">
            <RoutesTab />
          </TabsContent>

          <TabsContent value="compare" className="mt-6">
            <CompareTab isActive={activeTab === "compare"} />
          </TabsContent>

          <TabsContent value="banking" className="mt-6">
            <BankingTab />
          </TabsContent>

          <TabsContent value="pooling" className="mt-6">
            <PoolingTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

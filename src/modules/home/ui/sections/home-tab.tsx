"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp } from "lucide-react";
import { OverviewTab } from "./overview-tab";
import { PredictionsTab } from "./predictions-tab";

export function HomeTabs() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <Tabs
      defaultValue={activeTab}
      onValueChange={setActiveTab}
      className="mb-8"
    >
      <TabsList className="mb-6">
        <TabsTrigger value="overview" className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          <span>Overview</span>
        </TabsTrigger>
        <TabsTrigger value="predictions" className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          <span>Predictions</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <OverviewTab />
      </TabsContent>

      <TabsContent value="predictions">
        <PredictionsTab />
      </TabsContent>
    </Tabs>
  );
}

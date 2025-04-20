"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { trpc } from "@/trpc/client";
import { useState, useEffect } from "react";
import { format } from "date-fns";

export function PredictionsTab() {
  // Get all available weeks
  const { data: weeks } = trpc.matches.getWeeks.useQuery();
  const [selectedWeek, setSelectedWeek] = useState<number | undefined>(
    undefined
  );

  // Set the default week to 9 if available
  useEffect(() => {
    if (weeks && weeks.length > 0) {
      if (weeks.includes(9)) {
        setSelectedWeek(9);
      } else {
        setSelectedWeek(weeks[0]);
      }
    }
  }, [weeks]);

  // Get sample predictions for display
  const { data: predictions, isLoading } =
    trpc.predictions.getSamplePredictions.useQuery(
      { week: selectedWeek, limit: 2 },
      { enabled: selectedWeek !== undefined }
    );

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Game Predictions</CardTitle>
            <CardDescription>
              Powered by our custom prediction model
            </CardDescription>
          </div>
          <Badge className="bg-green-600">76% Accuracy this season!</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading || !predictions ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : predictions.length > 0 ? (
          <div className="space-y-6">
            {predictions.map((prediction) => {
              const homeWinProb = Number(prediction.homeWinProbability);
              const awayWinProb = Number(prediction.awayWinProbability);

              // Determine projected winner
              const isHomeTeamFavored = homeWinProb >= awayWinProb;
              const favoredTeam = isHomeTeamFavored
                ? prediction.homeTeamName
                : prediction.awayTeamName;
              const favoredTeamColor = isHomeTeamFavored
                ? prediction.homeTeamColor
                : prediction.awayTeamColor;
              const winProbability = isHomeTeamFavored
                ? homeWinProb
                : awayWinProb;

              return (
                <div key={prediction.id} className="rounded-lg border p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-8 w-8 rounded-full"
                        style={{ backgroundColor: prediction.homeTeamColor }}
                      />
                      <span className="font-medium">
                        {prediction.homeTeamName}
                      </span>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">
                        Game Date
                      </div>
                      <div className="font-medium">
                        {format(new Date(prediction.date), "MMM d, HH:mm")}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {prediction.awayTeamName}
                      </span>
                      <div
                        className="h-8 w-8 rounded-full"
                        style={{ backgroundColor: prediction.awayTeamColor }}
                      />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1">
                      Win Probability
                    </h4>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-slate-200 rounded-full flex-1">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${winProbability}%`,
                            backgroundColor: favoredTeamColor,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">
                        {winProbability.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-center">
                      <span
                        className="font-medium"
                        style={{ color: favoredTeamColor }}
                      >
                        {favoredTeam}
                      </span>{" "}
                      projected to win
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No predictions available
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/data">View Model Data</Link>
        </Button>
        <Button asChild>
          <Link href="/predictions">All Predictions</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

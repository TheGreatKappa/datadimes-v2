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
import { CalendarDays, Trophy, TrendingUp, Loader2 } from "lucide-react";
import { StandingsSnapshot } from "../components/standings-snapshot";
import { trpc } from "@/trpc/client";
import { format } from "date-fns";
import { useEffect, useState } from "react";

export function OverviewTab() {
  // First, get all available weeks to determine the current/upcoming week
  const { data: weeks, isLoading: weeksLoading } =
    trpc.matches.getWeeks.useQuery();
  const [selectedWeek, setSelectedWeek] = useState<number | undefined>(
    undefined
  );

  // Find the first week that doesn't have scores yet (future games)
  // or default to week 9 as specified
  useEffect(() => {
    if (weeks && weeks.length > 0) {
      // Find matches for each week to determine which one is upcoming
      const determineUpcomingWeek = async () => {
        // Default to week 9 if available
        if (weeks.includes(9)) {
          setSelectedWeek(9);
        } else {
          // Otherwise find first week without completed games
          // This might require additional API calls to check match status
          // For now we'll set a reasonable default
          const currentWeek =
            new Date().getMonth() >= 8
              ? Math.floor(
                  (new Date().getTime() - new Date("2025-09-04").getTime()) /
                    (7 * 24 * 60 * 60 * 1000)
                ) + 1
              : 9;

          // Ensure the week exists in our data
          const validWeek = weeks.includes(currentWeek)
            ? currentWeek
            : weeks[0];
          setSelectedWeek(validWeek);
        }
      };

      determineUpcomingWeek();
    }
  }, [weeks]);

  // Query matches for the selected week
  const { data: matches, isLoading: matchesLoading } =
    trpc.matches.getMatches.useQuery(
      { week: selectedWeek },
      { enabled: selectedWeek !== undefined }
    );

  // Get sample predictions for the selected week
  const { data: predictions, isLoading: predictionsLoading } =
    trpc.predictions.getSamplePredictions.useQuery(
      { week: selectedWeek, limit: 2 },
      { enabled: selectedWeek !== undefined }
    );

  // Take just the first 3 matches for the overview
  const upcomingMatches = matches?.slice(0, 3);

  // Combined loading state
  const isLoading =
    weeksLoading || matchesLoading || selectedWeek === undefined;

  const isPredictionsLoading = predictionsLoading || selectedWeek === undefined;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            <CardTitle>Upcoming Matches</CardTitle>
          </div>
          <CardDescription>
            {selectedWeek
              ? `Week ${selectedWeek} matchups`
              : "Loading matchups..."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : upcomingMatches && upcomingMatches.length > 0 ? (
            <div className="space-y-4">
              {upcomingMatches.map((match) => (
                <Link
                  key={match.id}
                  href={`/matches/${match.week}/${match.id}`}
                  className="block"
                >
                  <div className="rounded-lg border p-4 transition-colors hover:bg-accent/50 cursor-pointer">
                    <div className="flex items-center">
                      <div className="w-1/3 flex items-center">
                        <div
                          className="h-10 w-10 rounded-full mr-3 flex-shrink-0"
                          style={{
                            backgroundColor: match.awayTeam.primaryColor,
                          }}
                        />
                        <span className="font-medium">
                          {match.awayTeam.name}
                        </span>
                      </div>

                      <div className="w-1/3 text-center">
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(match.date), "MMM d")}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(match.date), "HH:mm")}
                        </div>
                      </div>

                      <div className="w-1/3 flex items-center justify-end">
                        <span className="font-medium text-right mr-3">
                          {match.homeTeam.name}
                        </span>
                        <div
                          className="h-10 w-10 rounded-full flex-shrink-0"
                          style={{
                            backgroundColor: match.homeTeam.primaryColor,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No upcoming matches scheduled
            </div>
          )}
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/matches">View All Matches</Link>
          </Button>
        </CardFooter>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            <CardTitle>Prediction Highlights</CardTitle>
          </div>
          <CardDescription>From our custom prediction model</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {isPredictionsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : predictions && predictions.length > 0 ? (
            <div className="space-y-4">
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
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-10 w-10 rounded-full"
                          style={{ backgroundColor: prediction.homeTeamColor }}
                        />
                        <span className="font-medium">
                          {prediction.homeTeamName}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(prediction.date), "MMM d, HH:mm")}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {prediction.awayTeamName}
                        </span>
                        <div
                          className="h-10 w-10 rounded-full"
                          style={{ backgroundColor: prediction.awayTeamColor }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="h-2 bg-slate-200 rounded-full flex-1">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${winProbability}%`,
                            backgroundColor: favoredTeamColor,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium">
                        {winProbability.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-center text-muted-foreground">
                      <span
                        className="font-medium"
                        style={{ color: favoredTeamColor }}
                      >
                        {favoredTeam}
                      </span>{" "}
                      projected to win
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No predictions available
            </div>
          )}
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/predictions">View All Predictions</Link>
          </Button>
        </CardFooter>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            <CardTitle>Standings Snapshot</CardTitle>
          </div>
          <CardDescription>Current division leaders</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <StandingsSnapshot />
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/standings">View Full Standings</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

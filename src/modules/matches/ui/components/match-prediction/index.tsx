"use client";

import { trpc } from "@/trpc/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp } from "lucide-react";
import Link from "next/link";

interface MatchPredictionProps {
  matchId: string;
}

export const MatchPrediction = ({ matchId }: MatchPredictionProps) => {
  const { data: prediction, isLoading } =
    trpc.predictions.getMatchPrediction.useQuery(
      { matchId },
      {
        enabled: !!matchId,
        staleTime: Infinity, // Predictions won't change often
      }
    );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-4">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!prediction) {
    return null; // No prediction available, don't show anything
  }

  // Determine projected winner
  const homeWinProb = Number(prediction.homeWinProbability);
  const awayWinProb = Number(prediction.awayWinProbability);
  const isHomeTeamFavored = homeWinProb >= awayWinProb;

  const favoredTeam = isHomeTeamFavored
    ? prediction.homeTeamName
    : prediction.awayTeamName;
  const favoredTeamColor = isHomeTeamFavored
    ? prediction.homeTeamColor
    : prediction.awayTeamColor;
  const winProbability = isHomeTeamFavored ? homeWinProb : awayWinProb;

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold">Model Prediction</h3>
        </div>

        <div className="flex flex-col space-y-4">
          <div className="flex justify-between">
            <div>
              <span className="text-sm font-medium">Home Win</span>
              <div className="text-lg font-semibold">
                {homeWinProb.toFixed(1)}%
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-medium">Away Win</span>
              <div className="text-lg font-semibold">
                {awayWinProb.toFixed(1)}%
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <div className="h-2 bg-slate-200 rounded-full flex-1">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${winProbability}%`,
                    backgroundColor: favoredTeamColor,
                  }}
                />
              </div>
            </div>
            <div className="mt-3 text-center text-base">
              Our model projects{" "}
              <span
                className="font-semibold"
                style={{ color: favoredTeamColor }}
              >
                {favoredTeam}
              </span>{" "}
              to win the match
              <span className="text-muted-foreground text-sm">
                {" "}
                ({winProbability.toFixed(0)}%)
              </span>
            </div>
            <div className="mt-4 flex justify-center">
              <Button asChild>
                <Link href="/predictions">View All Predictions</Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ThumbsUp } from "lucide-react";
import { trpc } from "@/trpc/client";
import { format } from "date-fns";
import { toast } from "sonner";

export const PredictionsTable = () => {
  const [selectedWeek, setSelectedWeek] = useState<number | undefined>(
    undefined
  );

  // Get the available weeks
  const { data: weeks } = trpc.predictions.getWeeks.useQuery();

  // Set the default selected week when weeks are loaded
  useEffect(() => {
    if (weeks && weeks.length > 0 && !selectedWeek) {
      setSelectedWeek(weeks[0]);
    }
  }, [weeks, selectedWeek]);

  // Fetch predictions for the selected week
  const { data, isLoading, error } = trpc.predictions.getPredictions.useQuery(
    {
      week: selectedWeek,
    },
    {
      enabled: selectedWeek !== undefined,
      onError: (error) => {
        console.error("Error fetching predictions:", error);
        toast.error(`Error loading predictions: ${error.message}`);
      },
      retry: 1, // Only retry once to avoid excessive error messages
    }
  );

  // Set up the upvote mutation
  const upvoteMutation = trpc.predictions.upvotePrediction.useMutation({
    onSuccess: () => {
      // Invalidate the query to refetch data with updated upvote count
      utils.predictions.getPredictions.invalidate({ week: selectedWeek });
      toast.success("Upvote recorded!");
    },
    onError: (error) => {
      // Check if error is due to auth issues
      if (error.message.includes("UNAUTHORIZED")) {
        toast.error("Please sign in to upvote predictions");
      } else if (error.message.includes("already voted")) {
        toast.error("You've already voted for this prediction");
      } else {
        toast.error(`Error: ${error.message}`);
      }
    },
  });

  const utils = trpc.useContext();

  // Handle upvote
  const handleUpvote = (predictionId: string) => {
    upvoteMutation.mutate({ predictionId });
  };

  if (isLoading) {
    return <div className="p-4">Loading predictions...</div>;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800">
        <h3 className="font-bold">Error loading predictions:</h3>
        <pre className="mt-2 text-sm overflow-auto">{error.message}</pre>
      </div>
    );
  }

  if (!data || !data.items || data.items.length === 0) {
    return (
      <div className="p-4">No predictions available for the selected week</div>
    );
  }

  // Helper function to format date
  const formatMatchDate = (date: Date) => {
    return format(new Date(date), "MMM d, yyyy h:mm a");
  };

  // Helper function to determine background color based on win probability
  const getWinProbabilityColor = (probability: number) => {
    if (probability >= 75) return "bg-green-100";
    if (probability >= 60) return "bg-green-50";
    if (probability >= 50) return "bg-gray-50";
    if (probability >= 40) return "bg-red-50";
    return "bg-red-100";
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Week {selectedWeek} Predictions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Matchup</TableHead>
                <TableHead className="text-center">Predicted Winner</TableHead>
                <TableHead className="text-center">Home Win %</TableHead>
                <TableHead className="text-center">Away Win %</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-center">
                  Prediction Outcome
                </TableHead>
                <TableHead className="text-center">Upvotes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((prediction) => {
                // Determine if prediction was correct (only for completed games)
                let predictionOutcome = null;
                if (
                  prediction.status === "completed" &&
                  prediction.homeScore !== null &&
                  prediction.awayScore !== null
                ) {
                  const homeTeamWon =
                    prediction.homeScore > prediction.awayScore;
                  const predictedHomeTeamToWin =
                    prediction.predictedWinner === prediction.homeTeamId;
                  predictionOutcome = homeTeamWon === predictedHomeTeamToWin;
                }

                return (
                  <TableRow key={prediction.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatMatchDate(prediction.date)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {prediction.homeTeamAbbr} vs {prediction.awayTeamAbbr}
                    </TableCell>
                    <TableCell className="text-center font-semibold">
                      {prediction.winnerTeamAbbr}
                    </TableCell>
                    <TableCell
                      className={`text-center ${getWinProbabilityColor(
                        Number(prediction.homeWinProbability)
                      )}`}
                    >
                      {Number(prediction.homeWinProbability).toFixed(1)}%
                    </TableCell>
                    <TableCell
                      className={`text-center ${getWinProbabilityColor(
                        Number(prediction.awayWinProbability)
                      )}`}
                    >
                      {Number(prediction.awayWinProbability).toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-center capitalize">
                      {prediction.status.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-center">
                      {prediction.homeScore !== null &&
                      prediction.awayScore !== null
                        ? `${prediction.homeScore} - ${prediction.awayScore}`
                        : "N/A"}
                    </TableCell>
                    <TableCell className="text-center">
                      {predictionOutcome === null ? (
                        "Pending"
                      ) : predictionOutcome ? (
                        <span className="text-green-600 font-semibold">
                          Correct
                        </span>
                      ) : (
                        <span className="text-red-600 font-semibold">
                          Incorrect
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-medium">
                          {prediction.upvotes || 0}
                        </span>
                        <Button
                          variant={prediction.hasVoted ? "outline" : "ghost"}
                          size="sm"
                          onClick={() => handleUpvote(prediction.id)}
                          disabled={prediction.hasVoted}
                          title={
                            prediction.hasVoted
                              ? "You've already upvoted this prediction"
                              : "Upvote this prediction"
                          }
                          className={
                            prediction.hasVoted
                              ? "cursor-not-allowed opacity-50"
                              : ""
                          }
                        >
                          <ThumbsUp
                            size={16}
                            className={
                              prediction.hasVoted ? "text-blue-500" : ""
                            }
                          />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

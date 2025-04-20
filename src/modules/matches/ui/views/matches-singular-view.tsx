import { trpc } from "@/trpc/server";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { HydrateClient } from "@/trpc/server";
import { CommentSection } from "@/modules/comments/ui/sections/comment-section";
import { MatchPrediction } from "../components/match-prediction";

interface MatchesSingularViewProps {
  matchId: string;
  weekNumber: string;
}

export const MatchesSingularView = async ({
  matchId,
  weekNumber,
}: MatchesSingularViewProps) => {
  try {
    const match = await trpc.matches.getMatchById({ id: matchId });

    const displayStadium = match.stadium || match.homeTeam.stadium;
    const displayCity = match.city || match.homeTeam.city;

    return (
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <Link href={`/matches?week=${weekNumber}`}>
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Matches
            </Button>
          </Link>
        </div>

        <div className="mb-4">
          <h1 className="text-3xl font-bold">
            {match.awayTeam.name} @ {match.homeTeam.name}
          </h1>
          <p className="text-muted-foreground">
            {format(new Date(match.date), "EEEE, MMMM d, yyyy h:mm a")}
          </p>
        </div>

        {/* Prediction Component */}
        <HydrateClient>
          <MatchPrediction matchId={matchId} />
        </HydrateClient>

        <div className="mb-8 overflow-hidden rounded-lg border bg-card shadow">
          <div className="bg-muted/50 p-4 text-center">
            <p className="text-sm font-medium">
              {displayStadium} • {displayCity}
            </p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-3 items-center gap-4">
              <div className="text-center">
                <div className="mb-2 text-lg font-bold">
                  {match.homeTeam.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {match.homeTeam.city}
                </div>
                <div
                  className="mx-auto mt-2 h-4 w-16 rounded"
                  style={{ backgroundColor: match.homeTeam.primaryColor }}
                ></div>
              </div>

              <div className="text-center">
                {match.status === "completed" ? (
                  <div className="text-4xl font-bold">
                    {match.homeScore} - {match.awayScore}
                  </div>
                ) : match.status === "in_progress" ? (
                  <div>
                    <div className="text-4xl font-bold">
                      {match.homeScore ?? 0} - {match.awayScore ?? 0}
                    </div>
                    <div className="mt-2 rounded-full bg-red-500 px-3 py-1 text-xs font-medium text-white">
                      LIVE
                    </div>
                  </div>
                ) : (
                  <div className="text-sm font-medium">
                    {format(new Date(match.date), "h:mm a")}
                  </div>
                )}
              </div>

              <div className="text-center">
                <div className="mb-2 text-lg font-bold">
                  {match.awayTeam.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {match.awayTeam.city}
                </div>
                <div
                  className="mx-auto mt-2 h-4 w-16 rounded"
                  style={{ backgroundColor: match.awayTeam.primaryColor }}
                ></div>
              </div>
            </div>
          </div>

          <div className="border-t p-4">
            <h2 className="mb-2 font-semibold">Match Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Home Team</p>
                <p>
                  {match.homeTeam.name} ({match.homeTeam.abbreviation})
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Away Team</p>
                <p>
                  {match.awayTeam.name} ({match.awayTeam.abbreviation})
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Stadium</p>
                <p>{displayStadium}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <p className="capitalize">{match.status.replace("_", " ")}</p>
              </div>
            </div>
          </div>
        </div>
        {/* Comments Section */}
        <HydrateClient>
          <CommentSection matchId={matchId} />
        </HydrateClient>
      </div>
    );
  } catch (error) {
    return notFound();
  }
};

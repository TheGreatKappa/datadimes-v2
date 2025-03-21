"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/trpc/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { useAuth } from "@clerk/nextjs";
import { Heart } from "lucide-react";

interface MatchesMainViewProps {
  defaultWeek?: number;
}

export const MatchesMainView = ({ defaultWeek }: MatchesMainViewProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { userId } = useAuth();

  const { data: userProfile } = trpc.users.getProfile.useQuery(undefined, {
    enabled: !!userId,
  });

  const favoriteTeamId = userProfile?.favoriteTeamId;

  const weekParam = searchParams.get("week");
  const [selectedWeek, setSelectedWeek] = useState<number | undefined>(
    weekParam ? Number.parseInt(weekParam) : defaultWeek
  );

  const { data: weeks, isLoading: isLoadingWeeks } =
    trpc.matches.getWeeks.useQuery();

  // Fetch matches based on whether the user is logged in or not.
  const { data: matches, isLoading } = trpc.matches.getMatches.useQuery({
    week: selectedWeek,
  });
  const { data: favoriteMatches } =
    trpc.matches.getMatchesWithFavoriteFirst.useQuery(
      { week: selectedWeek },
      { enabled: !!userId }
    );

  const displayedMatches = userId ? favoriteMatches : matches;

  const displayStadium = (match: any) =>
    match.stadium || match.homeTeam.stadium;

  const displayCity = (match: any) => match.city || match.homeTeam.city;

  useEffect(() => {
    if (selectedWeek) {
      router.push(`/matches?week=${selectedWeek}`);
    } else {
      router.push("/matches");
    }
  }, [selectedWeek, router]);

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Matches</h1>

        <div className="flex items-center gap-4">
          <Select
            value={selectedWeek?.toString() || "all"}
            onValueChange={(value) =>
              setSelectedWeek(
                value === "all" ? undefined : Number.parseInt(value)
              )
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Week" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Weeks</SelectItem>
              {weeks?.map((week) => (
                <SelectItem key={week} value={week.toString()}>
                  Week {week}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {displayedMatches?.map((match) => (
            <Link
              key={match.id}
              href={`/matches/${match.week}/${match.id}`}
              className="block transition-transform hover:scale-[1.02]"
            >
              <Card>
                <CardHeader className="bg-muted/50 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Week {match.week} -{" "}
                    {format(new Date(match.date), "MMM d, yyyy h:mm a")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="grid grid-cols-3 items-center gap-2">
                    <div className="flex items-center justify-end gap-1">
                      <span className="font-semibold">
                        {match.homeTeam.name}
                      </span>
                      {favoriteTeamId === match.homeTeam.id && (
                        <Heart
                          className="h-4 w-4 fill-red-500 text-red-500"
                          aria-label="Favorite team"
                        />
                      )}
                    </div>
                    <div className="flex justify-center">
                      {match.status === "completed" ? (
                        <div className="text-center font-bold">
                          {match.homeScore} - {match.awayScore}
                        </div>
                      ) : (
                        <div className="rounded bg-primary/10 px-2 py-1 text-xs">
                          {match.status === "in_progress"
                            ? "LIVE"
                            : match.status === "tbd"
                            ? "TBD"
                            : "UPCOMING"}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {favoriteTeamId === match.awayTeam.id && (
                        <Heart
                          className="h-4 w-4 fill-red-500 text-red-500"
                          aria-label="Favorite team"
                        />
                      )}
                      <span className="font-semibold">
                        {match.awayTeam.name}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-center text-xs text-muted-foreground">
                    {displayStadium(match)} • {displayCity(match)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

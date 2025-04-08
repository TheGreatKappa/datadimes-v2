"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { trpc } from "@/trpc/client";

export const StandingsSnapshot = () => {
  const { data: standings, isLoading } = trpc.teams.getStandings.useQuery();
  const [currentDivisionIndex, setCurrentDivisionIndex] = useState(0);

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!standings) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        No standings data available
      </div>
    );
  }

  // Create a flat array of all divisions with their conference
  const allDivisions: {
    conference: string;
    division: string;
    teams: any[];
  }[] = [];

  Object.keys(standings).forEach((conference) => {
    Object.keys(standings[conference]).forEach((division) => {
      allDivisions.push({
        conference,
        division,
        teams: standings[conference][division],
      });
    });
  });

  const totalDivisions = allDivisions.length;
  const currentDivision = allDivisions[currentDivisionIndex];

  const goToPrevious = () => {
    setCurrentDivisionIndex((prev) =>
      prev === 0 ? totalDivisions - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentDivisionIndex((prev) =>
      prev === totalDivisions - 1 ? 0 : prev + 1
    );
  };

  // Sort teams by wins (descending)
  const sortedTeams = [...currentDivision.teams].sort(
    (a, b) => b.wins - a.wins
  );
  const divisionLeader = sortedTeams[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">
          {currentDivision.conference} {currentDivision.division}
        </h3>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous division</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={goToNext}
          >
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next division</span>
          </Button>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="h-10 w-10 rounded-full flex-shrink-0"
            style={{ backgroundColor: divisionLeader.primaryColor }}
          />
          <div>
            <div className="font-medium">
              {divisionLeader.city} {divisionLeader.name}
            </div>
            <div className="text-sm text-muted-foreground">Division Leader</div>
          </div>
          <Badge className="ml-auto bg-black text-white">
            {divisionLeader.wins}-{divisionLeader.losses}
            {divisionLeader.ties > 0 ? `-${divisionLeader.ties}` : ""}
          </Badge>
        </div>

        <div className="space-y-2 mt-4">
          {sortedTeams.slice(1).map((team) => (
            <div key={team.id} className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: team.primaryColor }}
                />
                <span className="text-sm">
                  {team.city} {team.name}
                </span>
              </div>
              <span className="text-sm">
                {team.wins}-{team.losses}
                {team.ties > 0 ? `-${team.ties}` : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

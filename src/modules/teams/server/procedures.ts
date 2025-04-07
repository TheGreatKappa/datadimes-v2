import { createTRPCRouter, baseProcedure } from "@/trpc/init";
import { teams } from "@/db/schema";
import { db } from "@/db";
import { asc } from "drizzle-orm";

export const teamsRouter = createTRPCRouter({
  getMany: baseProcedure.query(async () => {
    const data = await db.select().from(teams).orderBy(asc(teams.city));
    return data;
  }),

  getStandings: baseProcedure.query(async () => {
    const allTeams = await db.select().from(teams);

    const standings = allTeams.reduce(
      (acc, team) => {
        // Initialize conference if it doesn't exist
        if (!acc[team.conference]) {
          acc[team.conference] = {};
        }

        // Initialize division if it doesn't exist
        if (!acc[team.conference][team.division]) {
          acc[team.conference][team.division] = [];
        }

        // Placeholder stats
        acc[team.conference][team.division].push({
          ...team,
          wins: 0,
          losses: 0,
          ties: 0,
          winPct: 0,
          pointsFor: 0,
          pointsAgainst: 0,
          divisionRecord: "0-0",
          conferenceRecord: "0-0",
          streak: "-",
        });

        return acc;
      },
      {} as Record<
        string,
        Record<
          string,
          Array<
            (typeof allTeams)[number] & {
              wins: number;
              losses: number;
              ties: number;
              winPct: number;
              pointsFor: number;
              pointsAgainst: number;
              divisionRecord: string;
              conferenceRecord: string;
              streak: string;
            }
          >
        >
      >
    );

    Object.keys(standings).forEach((conference) => {
      Object.keys(standings[conference]).forEach((division) => {
        standings[conference][division].sort((a, b) =>
          a.city.localeCompare(b.city)
        );
      });
    });

    return standings;
  }),
});

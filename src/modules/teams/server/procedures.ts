import { createTRPCRouter, baseProcedure } from "@/trpc/init";
import { teams, matches } from "@/db/schema";
import { db } from "@/db";
import { asc, eq, or, and, inArray } from "drizzle-orm";

export const teamsRouter = createTRPCRouter({
  getMany: baseProcedure.query(async () => {
    const data = await db.select().from(teams).orderBy(asc(teams.city));
    return data;
  }),

  getStandings: baseProcedure.query(async () => {
    // Fetch all teams
    const allTeams = await db.select().from(teams);

    // Fetch all completed matches
    const completedMatches = await db
      .select()
      .from(matches)
      .where(eq(matches.status, "completed"));

    // Create a map for team IDs to their conference and division
    const teamInfoMap = new Map(
      allTeams.map((team) => [
        team.id,
        { conference: team.conference, division: team.division },
      ])
    );

    // Initialize team records with all teams
    const teamRecords = allTeams.reduce((acc, team) => {
      acc[team.id] = {
        team,
        wins: 0,
        losses: 0,
        ties: 0,
        winPct: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        divisionWins: 0,
        divisionLosses: 0,
        divisionTies: 0,
        conferenceWins: 0,
        conferenceLosses: 0,
        conferenceTies: 0,
        lastGames: [] as string[], // For streak calculation
      };
      return acc;
    }, {} as Record<number, any>);

    // Process each completed match to update team records
    completedMatches.forEach((match) => {
      if (match.homeScore === null || match.awayScore === null) return;

      const homeTeam = teamRecords[match.homeTeamId];
      const awayTeam = teamRecords[match.awayTeamId];

      // Skip if we don't have team records (shouldn't happen)
      if (!homeTeam || !awayTeam) return;

      const homeWon = match.homeScore > match.awayScore;
      const awayWon = match.awayScore > match.homeScore;
      const tie = match.homeScore === match.awayScore;

      // Same division check
      const sameDivision =
        teamInfoMap.get(match.homeTeamId)?.division ===
        teamInfoMap.get(match.awayTeamId)?.division;

      // Same conference check
      const sameConference =
        teamInfoMap.get(match.homeTeamId)?.conference ===
        teamInfoMap.get(match.awayTeamId)?.conference;

      // Update home team record
      homeTeam.pointsFor += match.homeScore;
      homeTeam.pointsAgainst += match.awayScore;

      if (homeWon) {
        homeTeam.wins += 1;
        homeTeam.lastGames.push("W");
        if (sameDivision) homeTeam.divisionWins += 1;
        if (sameConference) homeTeam.conferenceWins += 1;
      } else if (awayWon) {
        homeTeam.losses += 1;
        homeTeam.lastGames.push("L");
        if (sameDivision) homeTeam.divisionLosses += 1;
        if (sameConference) homeTeam.conferenceLosses += 1;
      } else if (tie) {
        homeTeam.ties += 1;
        homeTeam.lastGames.push("T");
        if (sameDivision) homeTeam.divisionTies += 1;
        if (sameConference) homeTeam.conferenceTies += 1;
      }

      // Update away team record
      awayTeam.pointsFor += match.awayScore;
      awayTeam.pointsAgainst += match.homeScore;

      if (awayWon) {
        awayTeam.wins += 1;
        awayTeam.lastGames.push("W");
        if (sameDivision) awayTeam.divisionWins += 1;
        if (sameConference) awayTeam.conferenceWins += 1;
      } else if (homeWon) {
        awayTeam.losses += 1;
        awayTeam.lastGames.push("L");
        if (sameDivision) awayTeam.divisionLosses += 1;
        if (sameConference) awayTeam.conferenceLosses += 1;
      } else if (tie) {
        awayTeam.ties += 1;
        awayTeam.lastGames.push("T");
        if (sameDivision) awayTeam.divisionTies += 1;
        if (sameConference) awayTeam.conferenceTies += 1;
      }
    });

    // Calculate win percentage and format records for each team
    Object.values(teamRecords).forEach((record) => {
      // Keep only the last 5 games for streak calculation
      record.lastGames = record.lastGames.slice(-5);

      // Calculate win percentage (ties count as half a win)
      const totalGames = record.wins + record.losses + record.ties;
      record.winPct =
        totalGames > 0
          ? Number(((record.wins + record.ties * 0.5) / totalGames).toFixed(3))
          : 0;

      // Format division and conference records
      record.divisionRecord = `${record.divisionWins}-${record.divisionLosses}${
        record.divisionTies > 0 ? `-${record.divisionTies}` : ""
      }`;
      record.conferenceRecord = `${record.conferenceWins}-${
        record.conferenceLosses
      }${record.conferenceTies > 0 ? `-${record.conferenceTies}` : ""}`;

      // Calculate streak
      record.streak = calculateStreak(record.lastGames);

      // Clean up internal fields we don't need to return
      delete record.lastGames;
      delete record.divisionWins;
      delete record.divisionLosses;
      delete record.divisionTies;
      delete record.conferenceWins;
      delete record.conferenceLosses;
      delete record.conferenceTies;
    });

    // Organize teams by conference and division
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

        // Add team with its record
        const teamWithRecord = {
          ...team,
          wins: teamRecords[team.id].wins,
          losses: teamRecords[team.id].losses,
          ties: teamRecords[team.id].ties,
          winPct: teamRecords[team.id].winPct,
          pointsFor: teamRecords[team.id].pointsFor,
          pointsAgainst: teamRecords[team.id].pointsAgainst,
          divisionRecord: teamRecords[team.id].divisionRecord,
          conferenceRecord: teamRecords[team.id].conferenceRecord,
          streak: teamRecords[team.id].streak,
        };

        acc[team.conference][team.division].push(teamWithRecord);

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

    // Sort divisions by standings criteria
    Object.keys(standings).forEach((conference) => {
      Object.keys(standings[conference]).forEach((division) => {
        standings[conference][division].sort((a, b) => {
          // Primary sort: Win percentage
          if (b.winPct !== a.winPct) return b.winPct - a.winPct;

          // Secondary sort: Head-to-head (not implemented here as it requires additional logic)

          // Tertiary sort: Division record
          const aDivWins = parseInt(a.divisionRecord.split("-")[0]);
          const bDivWins = parseInt(b.divisionRecord.split("-")[0]);
          if (bDivWins !== aDivWins) return bDivWins - aDivWins;

          // Fourth sort: Conference record
          const aConfWins = parseInt(a.conferenceRecord.split("-")[0]);
          const bConfWins = parseInt(b.conferenceRecord.split("-")[0]);
          if (bConfWins !== aConfWins) return bConfWins - aConfWins;

          // Fifth sort: Point differential
          const aPointDiff = a.pointsFor - a.pointsAgainst;
          const bPointDiff = b.pointsFor - b.pointsAgainst;
          if (bPointDiff !== aPointDiff) return bPointDiff - aPointDiff;

          // Last sort: Alphabetical by city
          return a.city.localeCompare(b.city);
        });
      });
    });

    return standings;
  }),
});

// Helper function to calculate streak string
function calculateStreak(lastGames: string[]): string {
  if (lastGames.length === 0) return "-";

  const currentChar = lastGames[lastGames.length - 1];
  let count = 0;

  // Count streak from the end of the array
  for (let i = lastGames.length - 1; i >= 0; i--) {
    if (lastGames[i] === currentChar) {
      count++;
    } else {
      break;
    }
  }

  return `${currentChar}${count}`;
}

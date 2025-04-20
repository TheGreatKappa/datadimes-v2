import { createTRPCRouter, baseProcedure } from "@/trpc/init";
import { teams, predictionData } from "@/db/schema";
import { db } from "@/db";
import { asc, eq, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { alias } from "drizzle-orm/pg-core";

export const dataRouter = createTRPCRouter({
  getPredictionData: baseProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(1),
        pageSize: z.number().int().positive().default(16),
      })
    )
    .query(async ({ input }) => {
      const { page, pageSize } = input;
      const offset = (page - 1) * pageSize;

      // Create an alias for the away teams table
      const awayTeams = alias(teams, "away_teams");

      // Get total count for pagination
      const totalCountResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(predictionData);

      const totalCount = totalCountResult[0].count;
      console.log("Total count:", totalCount);

      // Get paginated prediction data with team abbreviations
      const items = await db
        .select({
          id: predictionData.id,
          season: predictionData.season,
          week: predictionData.week,
          homeTeamId: predictionData.homeTeamId,
          awayTeamId: predictionData.awayTeamId,
          homeTeamAbbr: teams.abbreviation,
          awayTeamAbbr: awayTeams.abbreviation,
          homeScore: predictionData.homeScore,
          awayScore: predictionData.awayScore,
          homeTeamWin: predictionData.homeTeamWin,
          ewmaDynamicWindowRushingOffenseHome:
            predictionData.ewmaDynamicWindowRushingOffenseHome,
          ewmaDynamicWindowPassingOffenseHome:
            predictionData.ewmaDynamicWindowPassingOffenseHome,
          ewmaDynamicWindowRushingDefenseHome:
            predictionData.ewmaDynamicWindowRushingDefenseHome,
          ewmaDynamicWindowPassingDefenseHome:
            predictionData.ewmaDynamicWindowPassingDefenseHome,
          ewmaDynamicWindowEpaInterceptionOffenseHome:
            predictionData.ewmaDynamicWindowEpaInterceptionOffenseHome,
          ewmaDynamicWindowEpaFumbleOffenseHome:
            predictionData.ewmaDynamicWindowEpaFumbleOffenseHome,
          ewmaDynamicWindowEpaInterceptionDefenseHome:
            predictionData.ewmaDynamicWindowEpaInterceptionDefenseHome,
          ewmaDynamicWindowEpaFumbleDefenseHome:
            predictionData.ewmaDynamicWindowEpaFumbleDefenseHome,
          ewmaDynamicWindowThirdDownConversionRateOffenseHome:
            predictionData.ewmaDynamicWindowThirdDownConversionRateOffenseHome,
          ewmaDynamicWindowFourthDownConversionRateOffenseHome:
            predictionData.ewmaDynamicWindowFourthDownConversionRateOffenseHome,
          ewmaDynamicWindowThirdDownConversionRateDefenseHome:
            predictionData.ewmaDynamicWindowThirdDownConversionRateDefenseHome,
          ewmaDynamicWindowFourthDownConversionRateDefenseHome:
            predictionData.ewmaDynamicWindowFourthDownConversionRateDefenseHome,
          ewmaDynamicWindowRushingOffenseAway:
            predictionData.ewmaDynamicWindowRushingOffenseAway,
          ewmaDynamicWindowPassingOffenseAway:
            predictionData.ewmaDynamicWindowPassingOffenseAway,
          ewmaDynamicWindowRushingDefenseAway:
            predictionData.ewmaDynamicWindowRushingDefenseAway,
          ewmaDynamicWindowPassingDefenseAway:
            predictionData.ewmaDynamicWindowPassingDefenseAway,
          ewmaDynamicWindowEpaInterceptionOffenseAway:
            predictionData.ewmaDynamicWindowEpaInterceptionOffenseAway,
          ewmaDynamicWindowEpaFumbleOffenseAway:
            predictionData.ewmaDynamicWindowEpaFumbleOffenseAway,
          ewmaDynamicWindowEpaInterceptionDefenseAway:
            predictionData.ewmaDynamicWindowEpaInterceptionDefenseAway,
          ewmaDynamicWindowEpaFumbleDefenseAway:
            predictionData.ewmaDynamicWindowEpaFumbleDefenseAway,
          ewmaDynamicWindowThirdDownConversionRateOffenseAway:
            predictionData.ewmaDynamicWindowThirdDownConversionRateOffenseAway,
          ewmaDynamicWindowFourthDownConversionRateOffenseAway:
            predictionData.ewmaDynamicWindowFourthDownConversionRateOffenseAway,
          ewmaDynamicWindowThirdDownConversionRateDefenseAway:
            predictionData.ewmaDynamicWindowThirdDownConversionRateDefenseAway,
          ewmaDynamicWindowFourthDownConversionRateDefenseAway:
            predictionData.ewmaDynamicWindowFourthDownConversionRateDefenseAway,
          possessionRateHome: predictionData.possessionRateHome,
          possessionRateAway: predictionData.possessionRateAway,
        })
        .from(predictionData)
        .leftJoin(teams, eq(predictionData.homeTeamId, teams.id))
        .leftJoin(awayTeams, eq(predictionData.awayTeamId, awayTeams.id))
        .orderBy(desc(predictionData.season), asc(predictionData.week))
        .limit(pageSize)
        .offset(offset);

      console.log("Items fetched:", items.length);
      if (items.length > 0) {
        console.log("First item sample:", items[0]);
      }

      return {
        items,
        totalCount,
        pageCount: Math.ceil(totalCount / pageSize),
        page,
      };
    }),
});

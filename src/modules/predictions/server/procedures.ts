import { z } from "zod";
import {
  createTRPCRouter,
  baseProcedure,
  protectedProcedure,
} from "@/trpc/init";
import { teams, predictions, matches, userVotes, users } from "@/db/schema";
import { db } from "@/db";
import { eq, desc, and, asc } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

export const predictionsRouter = createTRPCRouter({
  getPredictions: protectedProcedure
    .input(
      z.object({
        week: z.number().int().positive().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { clerkID } = ctx.user;
      const { week } = input;

      // First, get the user's UUID from their clerkID
      const userResult = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.clerkID, clerkID))
        .limit(1);

      const userId = userResult.length > 0 ? userResult[0].id : null;

      // Create aliases for the teams tables
      const homeTeams = alias(teams, "home_teams");
      const awayTeams = alias(teams, "away_teams");
      const winnerTeams = alias(teams, "winner_teams");

      // Build the query conditions
      let whereCondition;
      if (week) {
        whereCondition = eq(matches.week, week);
      }

      // Create the base query
      const items = await db
        .select({
          id: predictions.id,
          matchId: predictions.matchId,
          homeTeamId: predictions.homeTeamId,
          awayTeamId: predictions.awayTeamId,
          homeTeamAbbr: homeTeams.abbreviation,
          awayTeamAbbr: awayTeams.abbreviation,
          winnerTeamAbbr: winnerTeams.abbreviation,
          homeWinProbability: predictions.homeWinProbability,
          awayWinProbability: predictions.awayWinProbability,
          predictedWinner: predictions.predictedWinner,
          upvotes: predictions.upvotes,
          week: matches.week,
          date: matches.date,
          homeScore: matches.homeScore,
          awayScore: matches.awayScore,
          status: matches.status,
        })
        .from(predictions)
        .innerJoin(matches, eq(predictions.matchId, matches.id))
        .innerJoin(homeTeams, eq(predictions.homeTeamId, homeTeams.id))
        .innerJoin(awayTeams, eq(predictions.awayTeamId, awayTeams.id))
        .innerJoin(winnerTeams, eq(predictions.predictedWinner, winnerTeams.id))
        .where(whereCondition)
        .orderBy(asc(matches.date), desc(predictions.upvotes));

      // Get user votes separately and merge them with the results
      // Only query user votes if we have a valid userId
      const userVotesMap = {};

      if (userId) {
        const userVotesResult = await db
          .select({
            predictionId: userVotes.predictionId,
          })
          .from(userVotes)
          .where(eq(userVotes.userId, userId));

        userVotesResult.forEach((vote) => {
          userVotesMap[vote.predictionId] = true;
        });
      }

      // Add hasVoted flag to each prediction
      const itemsWithVotes = items.map((prediction) => ({
        ...prediction,
        hasVoted: !!userVotesMap[prediction.id],
      }));

      return { items: itemsWithVotes };
    }),

  getMatchPrediction: baseProcedure
    .input(z.object({ matchId: z.string().uuid() }))
    .query(async ({ input }) => {
      const { matchId } = input;

      // Create aliases for the teams tables
      const homeTeams = alias(teams, "home_teams");
      const awayTeams = alias(teams, "away_teams");
      const winnerTeams = alias(teams, "winner_teams");

      // Query to get prediction for the specific match
      const result = await db
        .select({
          id: predictions.id,
          matchId: predictions.matchId,
          homeTeamId: predictions.homeTeamId,
          awayTeamId: predictions.awayTeamId,
          homeTeamName: homeTeams.name,
          awayTeamName: awayTeams.name,
          homeTeamColor: homeTeams.primaryColor,
          awayTeamColor: awayTeams.primaryColor,
          homeTeamAbbr: homeTeams.abbreviation,
          awayTeamAbbr: awayTeams.abbreviation,
          winnerTeamAbbr: winnerTeams.abbreviation,
          winnerTeamName: winnerTeams.name,
          homeWinProbability: predictions.homeWinProbability,
          awayWinProbability: predictions.awayWinProbability,
          predictedWinner: predictions.predictedWinner,
          upvotes: predictions.upvotes,
        })
        .from(predictions)
        .innerJoin(homeTeams, eq(predictions.homeTeamId, homeTeams.id))
        .innerJoin(awayTeams, eq(predictions.awayTeamId, awayTeams.id))
        .innerJoin(winnerTeams, eq(predictions.predictedWinner, winnerTeams.id))
        .where(eq(predictions.matchId, matchId))
        .limit(1);

      return result.length > 0 ? result[0] : null;
    }),

  getSamplePredictions: baseProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(2),
        week: z.number().int().positive().optional(),
      })
    )
    .query(async ({ input }) => {
      const { limit, week } = input;

      // Create aliases for the teams tables
      const homeTeams = alias(teams, "home_teams");
      const awayTeams = alias(teams, "away_teams");
      const winnerTeams = alias(teams, "winner_teams");

      // Build the query conditions
      let whereCondition;
      if (week) {
        whereCondition = eq(matches.week, week);
      }

      // Create the base query to get a sample of predictions
      const items = await db
        .select({
          id: predictions.id,
          matchId: predictions.matchId,
          homeTeamId: predictions.homeTeamId,
          awayTeamId: predictions.awayTeamId,
          homeTeamAbbr: homeTeams.abbreviation,
          awayTeamAbbr: awayTeams.abbreviation,
          homeTeamName: homeTeams.name,
          awayTeamName: awayTeams.name,
          homeTeamColor: homeTeams.primaryColor,
          awayTeamColor: awayTeams.primaryColor,
          winnerTeamAbbr: winnerTeams.abbreviation,
          homeWinProbability: predictions.homeWinProbability,
          awayWinProbability: predictions.awayWinProbability,
          predictedWinner: predictions.predictedWinner,
          upvotes: predictions.upvotes,
          week: matches.week,
          date: matches.date,
          homeScore: matches.homeScore,
          awayScore: matches.awayScore,
          status: matches.status,
        })
        .from(predictions)
        .innerJoin(matches, eq(predictions.matchId, matches.id))
        .innerJoin(homeTeams, eq(predictions.homeTeamId, homeTeams.id))
        .innerJoin(awayTeams, eq(predictions.awayTeamId, awayTeams.id))
        .innerJoin(winnerTeams, eq(predictions.predictedWinner, winnerTeams.id))
        .where(whereCondition)
        .orderBy(desc(matches.date), desc(predictions.upvotes))
        .limit(limit);

      return items;
    }),

  getWeeks: protectedProcedure.query(async ({ ctx }) => {
    const result = await db
      .select({
        week: matches.week,
      })
      .from(matches)
      .innerJoin(predictions, eq(matches.id, predictions.matchId))
      .groupBy(matches.week)
      .orderBy(matches.week);

    return result.map((item) => item.week);
  }),

  upvotePrediction: protectedProcedure
    .input(
      z.object({
        predictionId: z.string().uuid(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { clerkID } = ctx.user;
      const { predictionId } = input;

      // Get user ID from clerk ID
      const userResult = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.clerkID, clerkID))
        .limit(1);

      if (userResult.length === 0) {
        throw new Error("User not found");
      }

      const userId = userResult[0].id;

      // Check if the user has already voted for this prediction
      const existingVote = await db
        .select()
        .from(userVotes)
        .where(
          and(
            eq(userVotes.userId, userId),
            eq(userVotes.predictionId, predictionId)
          )
        );

      if (existingVote.length > 0) {
        throw new Error("You have already voted for this prediction");
      }

      // Get the current prediction to retrieve its upvote count
      const currentPrediction = await db
        .select({ upvotes: predictions.upvotes })
        .from(predictions)
        .where(eq(predictions.id, predictionId))
        .limit(1);

      if (currentPrediction.length === 0) {
        throw new Error("Prediction not found");
      }

      try {
        // Since transactions are not supported, we'll perform operations sequentially

        // First record the user's vote - this ensures we don't increment the counter
        // if recording the vote fails
        await db.insert(userVotes).values({
          userId,
          predictionId,
        });

        // Then increment upvotes by 1
        const newUpvoteCount = (currentPrediction[0].upvotes || 0) + 1;

        // Update the prediction with the new upvote count
        await db
          .update(predictions)
          .set({
            upvotes: newUpvoteCount,
            updatedAt: new Date(),
          })
          .where(eq(predictions.id, predictionId));

        return {
          success: true,
          upvotes: newUpvoteCount,
        };
      } catch (error) {
        console.error("Error in upvote process:", error);
        throw new Error("Failed to record upvote");
      }
    }),
});

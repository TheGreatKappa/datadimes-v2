import { z } from "zod";
import {
  createTRPCRouter,
  baseProcedure,
  protectedProcedure,
} from "@/trpc/init";
import { matches, users } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { db } from "@/db";

export const matchesRouter = createTRPCRouter({
  getMatches: baseProcedure
    .input(
      z
        .object({
          week: z.number().optional(),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      // Get all matches for the specified week or all weeks if not specified
      const whereClause = input?.week
        ? eq(matches.week, input.week)
        : undefined;

      const allMatches = await ctx.db.query.matches.findMany({
        where: whereClause,
        with: {
          homeTeam: true,
          awayTeam: true,
        },
        orderBy: [asc(matches.week), asc(matches.date)],
      });

      return allMatches;
    }),

  getMatchesWithFavoriteFirst: protectedProcedure
    .input(
      z
        .object({
          week: z.number().optional(),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const { clerkID: userId } = ctx.user;

      // Get user's favorite team
      const user = await db.query.users.findFirst({
        where: eq(users.clerkID, userId),
        with: {
          favoriteTeam: true,
        },
      });

      const favoriteTeamId = user?.favoriteTeamId;

      // Get all matches for the specified week or all weeks if not specified
      const whereClause = input?.week
        ? eq(matches.week, input.week)
        : undefined;

      const allMatches = await db.query.matches.findMany({
        where: whereClause,
        with: {
          homeTeam: true,
          awayTeam: true,
        },
        orderBy: [asc(matches.week), asc(matches.date)],
      });

      // If user has a favorite team, sort matches to show favorite team's matches first
      if (favoriteTeamId) {
        return allMatches.sort((a, b) => {
          const aHasFavorite =
            a.homeTeamId === favoriteTeamId || a.awayTeamId === favoriteTeamId;
          const bHasFavorite =
            b.homeTeamId === favoriteTeamId || b.awayTeamId === favoriteTeamId;

          if (aHasFavorite && !bHasFavorite) return -1;
          if (!aHasFavorite && bHasFavorite) return 1;
          return 0;
        });
      }

      return allMatches;
    }),

  getMatchById: baseProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const match = await ctx.db.query.matches.findFirst({
        where: eq(matches.id, input.id),
        with: {
          homeTeam: true,
          awayTeam: true,
        },
      });

      if (!match) {
        throw new Error("Match not found");
      }

      return match;
    }),

  getWeeks: baseProcedure.query(async ({ ctx }) => {
    // Get all available weeks
    const result = await ctx.db
      .select({ week: matches.week })
      .from(matches)
      .groupBy(matches.week)
      .orderBy(asc(matches.week));

    return result.map((r) => r.week);
  }),
});

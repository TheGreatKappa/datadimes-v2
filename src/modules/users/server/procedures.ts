import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/db";

export const usersRouter = createTRPCRouter({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const { clerkID: userId } = ctx.user;
    const user = await db.query.users.findFirst({
      where: eq(users.clerkID, userId),
    });
    console.log(user);
    return user;
  }),

  updateFavoriteTeam: protectedProcedure
    .input(z.object({ teamId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const { clerkID: userId } = ctx.user;
      await db
        .update(users)
        .set({
          favoriteTeamId: input.teamId,
          updatedAt: new Date(),
        })
        .where(eq(users.clerkID, userId));

      return { success: true };
    }),
});

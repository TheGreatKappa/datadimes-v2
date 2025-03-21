import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "@/trpc/init";
import { comments, matches, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const commentsRouter = createTRPCRouter({
  getMatchComments: baseProcedure
    .input(z.object({ matchId: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.db.query.comments.findMany({
        where: eq(comments.matchId, input.matchId),
        orderBy: [desc(comments.createdAt)],
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              imageUrl: true,
            },
          },
        },
      });

      return result;
    }),

  addComment: protectedProcedure
    .input(
      z.object({
        matchId: z.string(),
        content: z.string().min(1),
        parentId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        console.log("Starting addComment procedure with input:", input);

        if (!ctx.auth) {
          console.error("Auth context is missing");
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const clerkId = ctx.auth.userId;
        console.log("Clerk ID from auth context:", clerkId);

        // Look up the user by their Clerk ID to get their UUID
        const userRecord = await ctx.db.query.users.findFirst({
          where: eq(users.clerkID, clerkId),
          columns: {
            id: true,
          },
        });

        if (!userRecord) {
          console.error(`User not found with Clerk ID: ${clerkId}`);
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
          });
        }

        const userId = userRecord.id;
        console.log("Found user UUID:", userId);

        // Make sure the match exists
        console.log("Checking if match exists:", input.matchId);
        const match = await ctx.db.query.matches.findFirst({
          where: eq(matches.id, input.matchId),
        });

        if (!match) {
          console.error(`Match not found with ID: ${input.matchId}`);
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Match not found",
          });
        }
        console.log("Match found:", match.id);

        // If there's a parent comment, verify it exists
        if (input.parentId) {
          console.log("Checking if parent comment exists:", input.parentId);
          const parentComment = await ctx.db.query.comments.findFirst({
            where: eq(comments.id, input.parentId),
          });

          if (!parentComment) {
            console.error(
              `Parent comment not found with ID: ${input.parentId}`
            );
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Parent comment not found",
            });
          }
          console.log("Parent comment found:", parentComment.id);
        }

        // Create the comment
        console.log("Inserting new comment");
        const commentData = {
          matchId: input.matchId,
          userId: userId, // Use the UUID from the users table
          content: input.content,
          parentId: input.parentId,
        };
        console.log("Comment data to insert:", commentData);

        try {
          const result = await ctx.db
            .insert(comments)
            .values(commentData)
            .returning();

          console.log("DB insert result:", result);

          // Check if result is valid
          if (!result || (Array.isArray(result) && result.length === 0)) {
            console.error("Insert operation returned empty result");
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to create comment",
            });
          }

          const newComment = "rows" in result ? result.rows[0] : result[0];

          if (!newComment) {
            console.error("Failed to extract new comment from result");
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to create comment",
            });
          }

          console.log("Successfully created comment:", newComment.id);
          return newComment;
        } catch (dbError) {
          console.error("Database error during comment insertion:", dbError);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Database error: ${
              dbError instanceof Error ? dbError.message : String(dbError)
            }`,
          });
        }
      } catch (error) {
        // Log the full error for debugging
        console.error("Error in addComment procedure:", error);

        // If it's already a TRPCError, rethrow it
        if (error instanceof TRPCError) {
          throw error;
        }

        // Otherwise, wrap it in a TRPCError
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            error instanceof Error
              ? error.message
              : "An unexpected error occurred",
          cause: error,
        });
      }
    }),
});

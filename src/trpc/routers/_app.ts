import { createTRPCRouter } from "../init";
import { matchesRouter } from "@/modules/matches/server/procedures";
import { teamsRouter } from "@/modules/teams/server/procedures";
import { usersRouter } from "@/modules/users/server/procedures";
import { commentsRouter } from "@/modules/comments/server/procedures";
import { dataRouter } from "@/modules/data/server/procedures";
import { predictionsRouter } from "@/modules/predictions/server/procedures";

export const appRouter = createTRPCRouter({
  teams: teamsRouter,
  users: usersRouter,
  matches: matchesRouter,
  comments: commentsRouter,
  data: dataRouter,
  predictions: predictionsRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

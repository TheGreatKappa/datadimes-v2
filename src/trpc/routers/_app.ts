import { createTRPCRouter } from "../init";
import { matchesRouter } from "@/modules/matches/server/procedures";
import { teamsRouter } from "@/modules/teams/server/procedures";
import { usersRouter } from "@/modules/users/server/procedures";

export const appRouter = createTRPCRouter({
  teams: teamsRouter,
  users: usersRouter,
  matches: matchesRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

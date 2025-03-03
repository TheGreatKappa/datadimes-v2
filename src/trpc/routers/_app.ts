import { createTRPCRouter } from "../init";
import { teamsRouter } from "@/modules/teams/server/procedures";
import { usersRouter } from "@/modules/users/server/procedures";

export const appRouter = createTRPCRouter({
  teams: teamsRouter,
  users: usersRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

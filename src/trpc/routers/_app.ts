import { createTRPCRouter } from "../init";
import { teamsRouter } from "@/modules/teams/server/procedures";
export const appRouter = createTRPCRouter({
  teams: teamsRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

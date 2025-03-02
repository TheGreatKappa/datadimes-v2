import { createTRPCRouter, baseProcedure } from "@/trpc/init";
import { teams } from "@/db/schema";
import { db } from "@/db"; // Direct import of the database

export const teamsRouter = createTRPCRouter({
  getMany: baseProcedure.query(async () => {
    const data = await db.select().from(teams);
    return data;
  }),
});

import { createTRPCRouter, baseProcedure } from "@/trpc/init";
import { teams } from "@/db/schema";
import { db } from "@/db";
import { asc } from "drizzle-orm";

export const teamsRouter = createTRPCRouter({
  getMany: baseProcedure.query(async () => {
    const data = await db.select().from(teams).orderBy(asc(teams.city));
    return data;
  }),
});

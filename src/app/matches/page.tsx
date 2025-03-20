import { MatchesMainView } from "@/modules/matches/ui/views/matches-main-view";
import { HydrateClient, trpc } from "@/trpc/server";

export default async function MatchesPage() {
  await trpc.matches.getWeeks.prefetch();

  await trpc.matches.getMatches.prefetch({ week: 1 });

  return (
    <HydrateClient>
      <MatchesMainView defaultWeek={1} />
    </HydrateClient>
  );
}

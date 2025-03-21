// app/matches/[week]/[uuid]/page.tsx
import { MatchesSingularView } from "@/modules/matches/ui/views/matches-singular-view";
import { HydrateClient, trpc } from "@/trpc/server";
import { notFound } from "next/navigation";

interface MatchDetailPageProps {
  params: {
    week: string;
    uuid: string;
  };
}

export default async function MatchDetailPage({
  params,
}: MatchDetailPageProps) {
  try {
    // First await the params before using them
    const resolvedParams = await Promise.resolve(params);

    // Then use the resolved params
    await trpc.matches.getMatchById.prefetch({ id: resolvedParams.uuid });

    return (
      <HydrateClient>
        <MatchesSingularView
          matchId={resolvedParams.uuid}
          weekNumber={resolvedParams.week}
        />
      </HydrateClient>
    );
  } catch (error) {
    return notFound();
  }
}

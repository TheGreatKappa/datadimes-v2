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
    // Prefetch the match data on the server
    await trpc.matches.getMatchById.prefetch({ id: params.uuid });

    return (
      <HydrateClient>
        <MatchesSingularView matchId={params.uuid} weekNumber={params.week} />
      </HydrateClient>
    );
  } catch (error) {
    return notFound();
  }
}

import { StandingsView } from "@/modules/standings/ui/views/standings-view";
import { HydrateClient, trpc } from "@/trpc/server";

const Page = async () => {
  return (
    <HydrateClient>
      <StandingsView />
    </HydrateClient>
  );
};

export default Page;

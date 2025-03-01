import { HomeView } from "@/modules/home/ui/views/home-view";
import { HydrateClient } from "@/trpc/server";

const Page = async () => {
  return (
    <HydrateClient>
      <HomeView />
    </HydrateClient>
  );
};

export default Page;

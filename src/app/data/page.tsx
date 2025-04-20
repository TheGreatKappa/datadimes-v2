import { HydrateClient } from "@/trpc/server";
import { DataView } from "@/modules/data/ui/views/data-view";

export default function DataPage() {
  return (
    <HydrateClient>
      <DataView />
    </HydrateClient>
  );
}

import { HydrateClient } from "@/trpc/server";
import { PredictionsView } from "@/modules/predictions/ui/views/predictions-view";

export default function DataPage() {
  return (
    <HydrateClient>
      <PredictionsView />
    </HydrateClient>
  );
}

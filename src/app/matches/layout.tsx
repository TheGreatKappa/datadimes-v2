import type React from "react";
import { MatchesLayout } from "@/modules/matches/ui/layouts/matches-layout";

export default function MatchesPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MatchesLayout>{children}</MatchesLayout>;
}

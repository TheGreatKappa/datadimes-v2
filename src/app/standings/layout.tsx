import type React from "react";
import { StandingsLayout } from "@/modules/standings/ui/layouts/standings-layout";

export default function StandingsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StandingsLayout>{children}</StandingsLayout>;
}

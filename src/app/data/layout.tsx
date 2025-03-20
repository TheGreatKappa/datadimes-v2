import type React from "react";
import { DataLayout } from "@/modules/data/ui/layouts/data-layout";

export default function StandingsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DataLayout>{children}</DataLayout>;
}

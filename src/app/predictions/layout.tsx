import type React from "react";
import { PredictionsLayout } from "@/modules/predictions/ui/layouts/predictions-layout";

export default function PredictionsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PredictionsLayout>{children}</PredictionsLayout>;
}

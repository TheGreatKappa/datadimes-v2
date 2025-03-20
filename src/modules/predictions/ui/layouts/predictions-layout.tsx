import type React from "react";
import { HomeNavbar } from "@/modules/home/ui/components/home-navbar";

interface PredictionsLayoutProps {
  children: React.ReactNode;
}

export const PredictionsLayout = ({ children }: PredictionsLayoutProps) => {
  return (
    <div className="w-full">
      <HomeNavbar />
      <div className="flex min-h-screen pt-[4rem]">
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

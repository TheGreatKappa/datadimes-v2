"use client";

import { trpc } from "@/trpc/client";
import { WelcomeSection } from "../sections/welcome-section";
import { HomeTabs } from "../sections/home-tab";
import { FavoriteTeamCTA } from "../sections/favourite-team-cta";
import { useAuth } from "@clerk/nextjs";

export const HomeView = () => {
  const { isSignedIn } = useAuth();

  // Only fetch user data if signed in
  const { data: userData } = trpc.users.getProfile.useQuery(undefined, {
    enabled: isSignedIn === true,
    retry: false,
  });

  // Fetch teams data for everyone
  const { data: teams } = trpc.teams.getMany.useQuery();

  // Find favorite team if user has one
  const favoriteTeam =
    userData?.favoriteTeamId && teams
      ? teams.find((team) => team.id === userData.favoriteTeamId)
      : null;

  return (
    <div className="container mx-auto px-4 py-8">
      <WelcomeSection userData={userData} favoriteTeam={favoriteTeam} />
      <HomeTabs />
      <FavoriteTeamCTA favoriteTeam={favoriteTeam} />
    </div>
  );
};

"use client";

import { UserCircleIcon, ShieldIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  UserButton,
  SignInButton,
  SignedIn,
  SignedOut,
  useUser,
} from "@clerk/nextjs";
import { FavoriteTeamModal } from "@/components/favourite-team-modal";
import { useState } from "react";
import { trpc } from "@/trpc/client";

export const AuthButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isSignedIn, user } = useUser();

  const { data: userProfile, isLoading } = trpc.users.getProfile.useQuery(
    undefined,
    { enabled: !!isSignedIn }
  );

  const needsToSetFavoriteTeam =
    isSignedIn && !isLoading && !userProfile?.favoriteTeamId;

  const FavoriteTeamIcon = () => (
    <div className="relative flex items-center justify-center">
      <ShieldIcon className="size-4" />
      {needsToSetFavoriteTeam && (
        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 ring-1 ring-white" />
      )}
    </div>
  );

  return (
    <>
      <SignedIn>
        <div className="relative">
          <UserButton
            appearance={{
              elements: {
                avatarBox:
                  "focus:ring-0 focus:ring-offset-0 focus:outline-none",
                userButtonTrigger: "focus:ring-0 focus:outline-none",
              },
            }}
          >
            <UserButton.MenuItems>
              <UserButton.Action
                label={
                  needsToSetFavoriteTeam
                    ? "Set Favourite Team"
                    : "Favourite Team"
                }
                labelIcon={<FavoriteTeamIcon />}
                onClick={() => setIsModalOpen(true)}
              />
              {needsToSetFavoriteTeam && (
                <div
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-red-500"
                  aria-label="Set your favorite team"
                />
              )}
              <UserButton.Action label="manageAccount" />
            </UserButton.MenuItems>
          </UserButton>

          {/* Notification dot when menu is closed */}
          {needsToSetFavoriteTeam && (
            <div
              className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white"
              aria-label="Action needed: Set your favorite team"
            />
          )}
        </div>
      </SignedIn>
      <SignedOut>
        <SignInButton mode="modal">
          <Button
            variant={"outline"}
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-500 border-blue-500/20 rounded-full shadow-none"
          >
            <UserCircleIcon />
            Sign in
          </Button>
        </SignInButton>
      </SignedOut>
      {isModalOpen && (
        <FavoriteTeamModal open={isModalOpen} setOpen={setIsModalOpen} />
      )}
    </>
  );
};

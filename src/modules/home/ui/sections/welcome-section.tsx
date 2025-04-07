"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";

interface WelcomeSectionProps {
  userData?: {
    name?: string | null;
  } | null;
  favoriteTeam?: {
    city: string;
    name: string;
  } | null;
}

export function WelcomeSection({
  userData,
  favoriteTeam,
}: WelcomeSectionProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();

  return (
    <section className="mb-8">
      <div className="rounded-lg bg-gradient-to-r from-slate-800 to-slate-900 p-8 text-white">
        <div className="max-w-3xl">
          {isLoaded && isSignedIn && userData ? (
            <>
              <h1 className="text-3xl font-bold mb-2">
                Welcome back, {userData.name || "Fan"}!
              </h1>
              {favoriteTeam ? (
                <p className="text-xl mb-6">
                  Your team, the {favoriteTeam.city} {favoriteTeam.name}, is
                  ready for game day.
                </p>
              ) : (
                <p className="text-xl mb-6">
                  Get the latest NFL stats, predictions, and join the
                  conversation.
                </p>
              )}
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold mb-4">DataDimes.</h1>
              <h1 className="text-2xl font-bold mb-2">
                The Social NFL Stats & Predictions Hub.
              </h1>
              <p className="text-xl mb-6">
                Data-driven insights, community discussions, and game
                predictions.
              </p>
            </>
          )}

          {isLoaded && !isSignedIn && (
            <div className="flex gap-4">
              <Button
                onClick={() => router.push("/sign-in")}
                variant="secondary"
              >
                Sign In
              </Button>
              <Button onClick={() => router.push("/sign-up")}>
                Create Account
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

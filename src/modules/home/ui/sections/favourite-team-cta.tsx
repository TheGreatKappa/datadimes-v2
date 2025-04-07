"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";

interface FavoriteTeamCTAProps {
  favoriteTeam: {
    city: string;
    name: string;
  } | null;
}

export function FavoriteTeamCTA({ favoriteTeam }: FavoriteTeamCTAProps) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded || !isSignedIn || favoriteTeam) {
    return null;
  }

  return (
    <Card className="bg-slate-50 border-slate-200">
      <CardHeader>
        <CardTitle>Personalize Your Experience</CardTitle>
        <CardDescription>
          Select your favorite NFL team to get customized stats and predictions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href="/profile">Set Favorite Team</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

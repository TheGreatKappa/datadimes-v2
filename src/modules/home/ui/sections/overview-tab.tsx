"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Trophy, TrendingUp, Loader2 } from "lucide-react";
import { trpc } from "@/trpc/client";
import { format } from "date-fns";

export function OverviewTab() {
  const { data: matches, isLoading: matchesLoading } =
    trpc.matches.getMatches.useQuery({
      // Get current or next week's matches
      // You could add logic to determine the current week
    });

  // Take just the first 3 matches for the overview
  const upcomingMatches = matches?.slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            <CardTitle>Upcoming Matches</CardTitle>
          </div>
          <CardDescription>This week&apos;s key matchups</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {matchesLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : upcomingMatches && upcomingMatches.length > 0 ? (
            <div className="space-y-4">
              {upcomingMatches.map((match) => (
                <Link
                  key={match.id}
                  href={`/matches/${match.week}/${match.id}`}
                  className="block"
                >
                  <div className="rounded-lg border p-4 transition-colors hover:bg-accent/50 cursor-pointer">
                    <div className="flex items-center">
                      <div className="w-1/3 flex items-center">
                        <div
                          className="h-10 w-10 rounded-full mr-3 flex-shrink-0"
                          style={{
                            backgroundColor: match.awayTeam.primaryColor,
                          }}
                        />
                        <span className="font-medium">
                          {match.awayTeam.name}
                        </span>
                      </div>

                      <div className="w-1/3 text-center">
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(match.date), "MMM d")}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(match.date), "HH:mm")}
                        </div>
                      </div>

                      <div className="w-1/3 flex items-center justify-end">
                        <span className="font-medium text-right mr-3">
                          {match.homeTeam.name}
                        </span>
                        <div
                          className="h-10 w-10 rounded-full flex-shrink-0"
                          style={{
                            backgroundColor: match.homeTeam.primaryColor,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No upcoming matches scheduled
            </div>
          )}
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/matches">View All Matches</Link>
          </Button>
        </CardFooter>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            <CardTitle>Prediction Highlights</CardTitle>
          </div>
          <CardDescription>From our custom prediction model</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <div className="space-y-4">
            <div className="rounded-lg border p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-red-600" />
                  <span className="font-medium">Chiefs</span>
                </div>
                <div className="font-bold">27-24</div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Bills</span>
                  <div className="h-10 w-10 rounded-full bg-blue-600" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-2 bg-slate-200 rounded-full flex-1">
                  <div
                    className="h-2 bg-red-600 rounded-full"
                    style={{ width: "58%" }}
                  ></div>
                </div>
                <span className="text-xs font-medium">58%</span>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-green-600" />
                  <span className="font-medium">Eagles</span>
                </div>
                <div className="font-bold">31-28</div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Cowboys</span>
                  <div className="h-10 w-10 rounded-full bg-blue-800" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-2 bg-slate-200 rounded-full flex-1">
                  <div
                    className="h-2 bg-green-600 rounded-full"
                    style={{ width: "53%" }}
                  ></div>
                </div>
                <span className="text-xs font-medium">53%</span>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/predictions">View All Predictions</Link>
          </Button>
        </CardFooter>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            <CardTitle>Standings Snapshot</CardTitle>
          </div>
          <CardDescription>Current division leaders</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3">AFC</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>East: Buffalo Bills</span>
                  <Badge className="bg-black text-white">7-2</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>North: Baltimore Ravens</span>
                  <Badge className="bg-black text-white">8-1</Badge>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">NFC</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>East: Philadelphia Eagles</span>
                  <Badge className="bg-black text-white">7-2</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>West: San Francisco 49ers</span>
                  <Badge className="bg-black text-white">6-3</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="mt-auto pt-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/standings">View Full Standings</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

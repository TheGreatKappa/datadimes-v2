"use client";

import { trpc } from "@/trpc/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const TeamsList = () => {
  // Using client-side tRPC to fetch teams data
  const teamsQuery = trpc.teams.getMany.useQuery();

  if (teamsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">NFL Teams</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (teamsQuery.error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">
          Error loading teams: {teamsQuery.error.message}
        </p>
      </div>
    );
  }

  const teams = teamsQuery.data || [];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">NFL Teams ({teams.length})</h2>

      {teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="overflow-hidden border-t-4"
              style={{ borderTopColor: team.primaryColor }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <span
                      className="w-8 h-8 rounded-full flex-shrink-0"
                      style={{ backgroundColor: team.primaryColor }}
                      aria-hidden="true"
                    ></span>
                    {team.city} {team.name}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm">
                  {/* Division and Stadium rows removed */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-8 border rounded-lg bg-gray-50">
          <p className="text-gray-500">No teams found</p>
        </div>
      )}
    </div>
  );
};

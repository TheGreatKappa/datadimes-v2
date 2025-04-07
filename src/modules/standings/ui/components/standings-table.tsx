"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/trpc/client";

export default function StandingsTable() {
  const { data: standings, isLoading } = trpc.teams.getStandings.useQuery();
  const [activeConference, setActiveConference] = useState<string>("AFC");

  if (isLoading) {
    return <div>Loading standings...</div>;
  }

  if (!standings) {
    return <div>No standings data available</div>;
  }

  const conferences = Object.keys(standings);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Standings</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue={activeConference}
          onValueChange={setActiveConference}
        >
          <TabsList className="mb-4">
            {conferences.map((conference) => (
              <TabsTrigger key={conference} value={conference}>
                {conference}
              </TabsTrigger>
            ))}
          </TabsList>

          {conferences.map((conference) => (
            <TabsContent key={conference} value={conference}>
              {Object.keys(standings[conference]).map((division) => (
                <div key={division} className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">
                    {conference} {division}
                  </h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Team</TableHead>
                        <TableHead className="w-[50px] text-center">
                          W
                        </TableHead>
                        <TableHead className="w-[50px] text-center">
                          L
                        </TableHead>
                        <TableHead className="w-[50px] text-center">
                          T
                        </TableHead>
                        <TableHead className="w-[80px] text-center">
                          PCT
                        </TableHead>
                        <TableHead className="w-[50px] text-center">
                          PF
                        </TableHead>
                        <TableHead className="w-[50px] text-center">
                          PA
                        </TableHead>
                        <TableHead className="w-[80px] text-center">
                          DIV
                        </TableHead>
                        <TableHead className="w-[80px] text-center">
                          CONF
                        </TableHead>
                        <TableHead className="w-[80px] text-center">
                          STRK
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {standings[conference][division].map((team) => (
                        <TableRow key={team.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: team.primaryColor }}
                              />
                              <span>
                                {team.city} {team.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {team.wins}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.losses}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.ties}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.winPct.toFixed(3)}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.pointsFor}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.pointsAgainst}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.divisionRecord}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.conferenceRecord}
                          </TableCell>
                          <TableCell className="text-center">
                            {team.streak}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

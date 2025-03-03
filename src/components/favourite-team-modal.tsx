"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { trpc } from "@/trpc/client";

type Team = {
  id: number;
  name: string;
  city: string;
  abbreviation: string;
  conference: string;
  division: string;
  primaryColor: string;
  secondaryColor: string;
};

export const FavoriteTeamModal = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  // Fetch teams using your trpc client pattern
  const { data: teamsData, isLoading: isLoadingTeams } =
    trpc.teams.getMany.useQuery(undefined, {
      enabled: open,
    });

  // Fetch user's current favorite team
  const { data: userData, isLoading: isLoadingUser } =
    trpc.users.getProfile.useQuery(undefined, {
      enabled: !!user?.id && open,
    });

  // Update user's favorite team mutation
  const { mutate: updateFavoriteTeam, isLoading: isUpdating } =
    trpc.users.updateFavoriteTeam.useMutation({
      onSuccess: () => {
        toast.success("Favorite team updated!");
        setOpen(false);
      },
      onError: (error) => {
        toast.error(`Failed to update: ${error.message}`);
      },
    });

  // Update teams state when data loads
  useEffect(() => {
    if (teamsData) {
      setTeams(teamsData);
    }
  }, [teamsData]);

  // Update selected team when user data loads
  useEffect(() => {
    if (userData?.favoriteTeamId) {
      setSelectedTeamId(userData.favoriteTeamId);
    }
  }, [userData]);

  const handleSave = () => {
    if (!selectedTeamId) {
      toast.error("Please select a team");
      return;
    }

    updateFavoriteTeam({ teamId: selectedTeamId });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center space-x-2 w-full justify-start"
        >
          <HeartIcon className="size-4" />
          <span>Favorite Team</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose Your Favorite Team</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select
            value={selectedTeamId?.toString() || ""}
            onValueChange={(value) => setSelectedTeamId(parseInt(value))}
            disabled={isLoadingTeams}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  isLoadingTeams ? "Loading teams..." : "Select a team"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {teams.map((team) => (
                <SelectItem
                  key={team.id}
                  value={team.id.toString()}
                  style={{
                    borderLeft: `4px solid ${team.primaryColor}`,
                    paddingLeft: "12px",
                  }}
                >
                  {team.city} {team.name} ({team.abbreviation})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoadingTeams || isUpdating}
            >
              {isUpdating ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

import { StandingsTable } from "../components/standings-table";

export const StandingsView = () => {
  return (
    <div className="max-w-[2400px] mx-auto mb-10 px-4 pt-2.5 flex flex-col gap-y-6">
      <StandingsTable />
    </div>
  );
};

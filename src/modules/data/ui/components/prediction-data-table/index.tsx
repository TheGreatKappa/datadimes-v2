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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { trpc } from "@/trpc/client";

// Helper function to safely format numeric values
const formatNumber = (value: any, decimals = 3) => {
  if (value === null || value === undefined) return "-";

  // Convert to number if it's not already
  const num = typeof value === "number" ? value : Number(value);

  // Check if it's a valid number
  if (isNaN(num)) return "-";

  // Format with the specified number of decimal places
  return num.toFixed(decimals);
};

export const PredictionDataTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading, error } = trpc.data.getPredictionData.useQuery({
    page: currentPage,
    pageSize: 16,
  });

  if (isLoading) {
    return <div>Loading prediction data...</div>;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800">
        <h3 className="font-bold">Error loading data:</h3>
        <pre className="mt-2 text-sm overflow-auto">{error.message}</pre>
      </div>
    );
  }

  if (!data || !data.items || data.items.length === 0) {
    return <div>No prediction data available</div>;
  }

  const totalPages = Math.ceil(data.totalCount / 16);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      // If we have fewer pages than the max to show, display all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always include first page
      pages.push(1);

      // Calculate start and end of page range to show
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're near the beginning
      if (currentPage <= 3) {
        endPage = Math.min(totalPages - 1, maxPagesToShow - 1);
      }

      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = Math.max(2, totalPages - maxPagesToShow + 2);
      }

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        pages.push("ellipsis-start");
      }

      // Add pages in the middle
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        pages.push("ellipsis-end");
      }

      // Always include last page
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Prediction Data</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-max">
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Season</TableHead>
                <TableHead className="text-center">Week</TableHead>
                <TableHead className="text-center">Teams</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-center">Home Win</TableHead>
                {/* Home Team Metrics */}
                <TableHead className="text-center bg-gray-50" colSpan={4}>
                  Home Offense
                </TableHead>
                <TableHead className="text-center bg-gray-50" colSpan={4}>
                  Home Defense
                </TableHead>
                <TableHead className="text-center bg-gray-50" colSpan={4}>
                  Home Conversion Rates
                </TableHead>
                {/* Away Team Metrics */}
                <TableHead className="text-center bg-gray-100" colSpan={4}>
                  Away Offense
                </TableHead>
                <TableHead className="text-center bg-gray-100" colSpan={4}>
                  Away Defense
                </TableHead>
                <TableHead className="text-center bg-gray-100" colSpan={4}>
                  Away Conversion Rates
                </TableHead>
                {/* Possession Rates */}
                <TableHead className="text-center">Possession Rates</TableHead>
              </TableRow>
              <TableRow>
                <TableHead className=""></TableHead>
                <TableHead className=""></TableHead>
                <TableHead className=""></TableHead>
                <TableHead className="text-center">H - A</TableHead>
                <TableHead className="text-center"></TableHead>

                {/* Home Team Metrics - Offense */}
                <TableHead className="text-center bg-gray-50">
                  Rush Off
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  Pass Off
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  EPA Int Off
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  EPA Fum Off
                </TableHead>

                {/* Home Team Metrics - Defense */}
                <TableHead className="text-center bg-gray-50">
                  Rush Def
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  Pass Def
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  EPA Int Def
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  EPA Fum Def
                </TableHead>

                {/* Home Team Metrics - Conversion Rates */}
                <TableHead className="text-center bg-gray-50">
                  3rd Down Off
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  4th Down Off
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  3rd Down Def
                </TableHead>
                <TableHead className="text-center bg-gray-50">
                  4th Down Def
                </TableHead>

                {/* Away Team Metrics - Offense */}
                <TableHead className="text-center bg-gray-100">
                  Rush Off
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  Pass Off
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  EPA Int Off
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  EPA Fum Off
                </TableHead>

                {/* Away Team Metrics - Defense */}
                <TableHead className="text-center bg-gray-100">
                  Rush Def
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  Pass Def
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  EPA Int Def
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  EPA Fum Def
                </TableHead>

                {/* Away Team Metrics - Conversion Rates */}
                <TableHead className="text-center bg-gray-100">
                  3rd Down Off
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  4th Down Off
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  3rd Down Def
                </TableHead>
                <TableHead className="text-center bg-gray-100">
                  4th Down Def
                </TableHead>

                {/* Possession Rates */}
                <TableHead className="text-center">Home - Away</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((prediction) => (
                <TableRow key={prediction.id}>
                  {/* Fixed columns */}
                  <TableCell className="text-center">
                    {prediction.season}
                  </TableCell>
                  <TableCell className="text-center">
                    {prediction.week}
                  </TableCell>
                  <TableCell className="text-center whitespace-nowrap">
                    {prediction.homeTeamAbbr} vs {prediction.awayTeamAbbr}
                  </TableCell>

                  {/* Score */}
                  <TableCell className="text-center whitespace-nowrap">
                    {prediction.homeScore ?? "-"} -{" "}
                    {prediction.awayScore ?? "-"}
                  </TableCell>

                  {/* Home Win */}
                  <TableCell className="text-center">
                    {prediction.homeTeamWin !== null
                      ? prediction.homeTeamWin === 1
                        ? "Yes"
                        : "No"
                      : "-"}
                  </TableCell>

                  {/* Home Team Metrics - Offense */}
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowRushingOffenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowPassingOffenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaInterceptionOffenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaFumbleOffenseHome
                    )}
                  </TableCell>

                  {/* Home Team Metrics - Defense */}
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowRushingDefenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowPassingDefenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaInterceptionDefenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaFumbleDefenseHome
                    )}
                  </TableCell>

                  {/* Home Team Metrics - Conversion Rates */}
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowThirdDownConversionRateOffenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowFourthDownConversionRateOffenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowThirdDownConversionRateDefenseHome
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-50">
                    {formatNumber(
                      prediction.ewmaDynamicWindowFourthDownConversionRateDefenseHome
                    )}
                  </TableCell>

                  {/* Away Team Metrics - Offense */}
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowRushingOffenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowPassingOffenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaInterceptionOffenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaFumbleOffenseAway
                    )}
                  </TableCell>

                  {/* Away Team Metrics - Defense */}
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowRushingDefenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowPassingDefenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaInterceptionDefenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowEpaFumbleDefenseAway
                    )}
                  </TableCell>

                  {/* Away Team Metrics - Conversion Rates */}
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowThirdDownConversionRateOffenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowFourthDownConversionRateOffenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowThirdDownConversionRateDefenseAway
                    )}
                  </TableCell>
                  <TableCell className="text-center bg-gray-100">
                    {formatNumber(
                      prediction.ewmaDynamicWindowFourthDownConversionRateDefenseAway
                    )}
                  </TableCell>

                  {/* Possession Rates */}
                  <TableCell className="text-center whitespace-nowrap">
                    {formatNumber(prediction.possessionRateHome)} -{" "}
                    {formatNumber(prediction.possessionRateAway)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {pageNumbers.map((page, index) => {
                if (page === "ellipsis-start" || page === "ellipsis-end") {
                  return (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }

                return (
                  <PaginationItem key={`page-${page}`}>
                    <PaginationLink
                      onClick={() => setCurrentPage(Number(page))}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
};

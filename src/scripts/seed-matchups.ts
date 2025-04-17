import { db } from "@/db";
import { matches } from "@/db/schema";
import fs from "fs/promises";
import path from "path";

// Define a map of team abbreviations to team IDs based on the schema
const teamAbbreviationToId: Record<string, number> = {
  BUF: 1,
  MIA: 2,
  NE: 3,
  NYJ: 4,
  BAL: 5,
  CIN: 6,
  CLE: 7,
  PIT: 8,
  HOU: 9,
  IND: 10,
  JAX: 11,
  TEN: 12,
  DEN: 13,
  KC: 14,
  LV: 15,
  LAC: 16,
  DAL: 17,
  NYG: 18,
  PHI: 19,
  WAS: 20,
  CHI: 21,
  DET: 22,
  GB: 23,
  MIN: 24,
  ATL: 25,
  CAR: 26,
  NO: 27,
  TB: 28,
  ARI: 29,
  LA: 30,
  SF: 31,
  SEA: 32,
};

// Helper function to parse CSV
function parseCSV(csvContent: string): any[] {
  const lines = csvContent.split("\n");
  const headers = lines[0].split(",");

  const result = [];

  // Start from 1 to skip header
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue; // Skip empty lines

    const values = lines[i].split(",");
    const obj: Record<string, any> = {};

    // Map each value to its header
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j].trim()] = values[j]?.trim();
    }

    result.push(obj);
  }

  return result;
}

// Function to create a Date object from CSV game data
function createGameDateTime(gameday: string, gametime: string): Date {
  // gameday format: "2024-09-05"
  // gametime format: "20:20" (24-hour format)

  const [year, month, day] = gameday.split("-").map(Number);
  const [hour, minute] = gametime.split(":").map(Number);

  // Create a UTC date
  return new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
}

// Function to check if a game is international based on stadium name and location
function isInternationalGame(
  stadium: string,
  location: string
): { isInternational: boolean; stadium?: string; city?: string } {
  if (location === "Neutral") {
    // Extract city from stadium name if possible
    if (stadium && stadium.includes("Tottenham")) {
      return {
        isInternational: true,
        stadium: "Tottenham Hotspur Stadium",
        city: "London",
      };
    } else if (stadium && stadium.includes("Wembley")) {
      return {
        isInternational: true,
        stadium: "Wembley Stadium",
        city: "London",
      };
    } else if (stadium && stadium.includes("Corinthians")) {
      return {
        isInternational: true,
        stadium: "Arena Corinthians",
        city: "São Paulo",
      };
    } else if (stadium && stadium.includes("Croke")) {
      return { isInternational: true, stadium: "Croke Park", city: "Dublin" };
    } else if (stadium && stadium.includes("Olympic")) {
      return {
        isInternational: true,
        stadium: "Olympic Stadium",
        city: "Berlin",
      };
    } else if (
      stadium &&
      (stadium.includes("Bernabéu") || stadium.includes("Bernabeu"))
    ) {
      return {
        isInternational: true,
        stadium: "Santiago Bernabéu Stadium",
        city: "Madrid",
      };
    }

    // If we can't identify the specific stadium but it's a neutral location,
    // it's likely an international game
    return { isInternational: true, stadium: stadium, city: "International" };
  }

  return { isInternational: false };
}

async function seedFromCSV() {
  try {
    console.log("Reading CSV file...");

    // Read the CSV file - adjust path as needed
    const csvFilePath = path.resolve(
      process.cwd(),
      "public/games_2024_regular_season.csv"
    );
    const csvContent = await fs.readFile(csvFilePath, "utf8");

    // Parse the CSV data
    const records = parseCSV(csvContent);

    console.log(`Successfully parsed ${records.length} games from CSV file`);

    // Transform the CSV data to match the schema
    const allMatches = records
      .map((record: any) => {
        const week = parseInt(record.week, 10);
        const homeTeamId = teamAbbreviationToId[record.home_team];
        const awayTeamId = teamAbbreviationToId[record.away_team];

        if (!homeTeamId || !awayTeamId) {
          console.warn(
            `Unknown team abbreviation: home=${record.home_team}, away=${record.away_team}`
          );
          return null; // Skip this record
        }

        // Convert date/time strings to a Date object
        const date = createGameDateTime(record.gameday, record.gametime);

        // Check if this is an international game
        const internationalInfo = isInternationalGame(
          record.stadium || "",
          record.location || ""
        );

        // Only include scores for weeks 1-8 as specified in the requirements
        const homeScore =
          week <= 8 ? parseInt(record.home_score, 10) || null : null;
        const awayScore =
          week <= 8 ? parseInt(record.away_score, 10) || null : null;

        return {
          homeTeamId,
          awayTeamId,
          week,
          date,
          status: week <= 8 ? "completed" : "scheduled",
          homeScore,
          awayScore,
          stadium: internationalInfo.isInternational
            ? internationalInfo.stadium
            : record.stadium,
          city: internationalInfo.isInternational
            ? internationalInfo.city
            : null,
        };
      })
      .filter(Boolean); // Remove any null entries

    // Insert all games into the database
    await db.insert(matches).values(allMatches);

    console.log(`Inserted ${allMatches.length} matches into the database`);
  } catch (error) {
    console.error("Error seeding matches from CSV:", error);
    throw error;
  }
}

async function main() {
  console.log("Seeding NFL season schedule from CSV...");

  try {
    await seedFromCSV();
    console.log("Full season schedule seeded successfully from CSV data.");
  } catch (error) {
    console.error("Error seeding schedule: ", error);
    process.exit(1);
  }
}

main();

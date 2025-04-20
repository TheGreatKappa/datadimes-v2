import { db } from "@/db";
import { predictions } from "@/db/schema";
import { matches } from "@/db/schema";
import fs from "fs/promises";
import path from "path";
import { eq, and } from "drizzle-orm";

// Define a map of team abbreviations to team IDs (using the same mapping from your seed-matchups.ts)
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

async function seedPredictions() {
  try {
    console.log("Reading predictions CSV file...");

    // Read the CSV file
    const csvFilePath = path.resolve(
      process.cwd(),
      "public/week_9_predictions.csv"
    );
    const csvContent = await fs.readFile(csvFilePath, "utf8");

    // Parse the CSV data
    const records = parseCSV(csvContent);

    console.log(`Successfully parsed ${records.length} records from CSV file`);

    // Find the corresponding match IDs for each prediction
    const predictionRecords = [];

    for (const record of records) {
      const homeTeamAbbr = record["Home Team"];
      const awayTeamAbbr = record["Away Team"];
      const predictedWinnerAbbr = record["Predicted Winner"];
      const homeWinPercentage = parseFloat(record["Home Win %"]);
      const awayWinPercentage = parseFloat(record["Away Win %"]);

      const homeTeamId = teamAbbreviationToId[homeTeamAbbr];
      const awayTeamId = teamAbbreviationToId[awayTeamAbbr];
      const predictedWinnerId = teamAbbreviationToId[predictedWinnerAbbr];

      if (!homeTeamId || !awayTeamId || !predictedWinnerId) {
        console.warn(
          `Unknown team abbreviation: home=${homeTeamAbbr}, away=${awayTeamAbbr}, winner=${predictedWinnerAbbr}`
        );
        continue; // Skip this record
      }

      // Find the corresponding match for these teams (assuming it's for week 9)
      const matchesResult = await db
        .select()
        .from(matches)
        .where(
          and(
            eq(matches.homeTeamId, homeTeamId),
            eq(matches.awayTeamId, awayTeamId),
            eq(matches.week, 9)
          )
        );

      if (matchesResult.length === 0) {
        console.warn(
          `No match found for teams ${homeTeamAbbr} vs ${awayTeamAbbr} in week 9`
        );
        continue;
      }

      const match = matchesResult[0];

      predictionRecords.push({
        matchId: match.id,
        homeTeamId,
        awayTeamId,
        homeWinProbability: homeWinPercentage,
        awayWinProbability: awayWinPercentage,
        predictedWinner: predictedWinnerId,
      });
    }

    // Insert predictions into the database
    if (predictionRecords.length > 0) {
      await db.insert(predictions).values(predictionRecords);
      console.log(
        `Inserted ${predictionRecords.length} predictions into the database`
      );
    } else {
      console.log("No valid predictions to insert");
    }
  } catch (error) {
    console.error("Error seeding predictions from CSV:", error);
    throw error;
  }
}

async function main() {
  console.log("Seeding NFL predictions from CSV...");

  try {
    await seedPredictions();
    console.log("NFL predictions seeded successfully.");
  } catch (error) {
    console.error("Error seeding predictions: ", error);
    process.exit(1);
  }
}

main();

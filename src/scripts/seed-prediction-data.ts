import { db } from "@/db";
import { predictionData } from "@/db/schema";
import fs from "fs/promises";
import path from "path";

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

// Helper function to safely parse a number, returning null if invalid
function parseFloatOrNull(value: string | undefined): number | null {
  if (!value || value === "" || value === "NaN") return null;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? null : parsed;
}

async function seedPredictionData() {
  try {
    console.log("Reading prediction data CSV file...");

    // Read the CSV file
    const csvFilePath = path.resolve(
      process.cwd(),
      "public/nfl_prediction_data.csv"
    );
    const csvContent = await fs.readFile(csvFilePath, "utf8");

    // Parse the CSV data
    const records = parseCSV(csvContent);

    console.log(`Successfully parsed ${records.length} records from CSV file`);

    // Transform the CSV data to match the schema
    const predictionRecords = records
      .map((record: any) => {
        const season = parseInt(record.season, 10);
        const week = parseInt(record.week, 10);
        const homeTeamId = teamAbbreviationToId[record.home_team];
        const awayTeamId = teamAbbreviationToId[record.away_team];

        if (!homeTeamId || !awayTeamId) {
          console.warn(
            `Unknown team abbreviation: home=${record.home_team}, away=${record.away_team}`
          );
          return null; // Skip this record
        }

        return {
          season,
          week,
          homeTeamId,
          awayTeamId,
          homeScore: record.home_score ? parseInt(record.home_score, 10) : null,
          awayScore: record.away_score ? parseInt(record.away_score, 10) : null,
          homeTeamWin: record.home_team_win
            ? parseInt(record.home_team_win, 10)
            : null,

          // EPA metrics and other features
          ewmaDynamicWindowRushingOffenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_rushing_offense_home
          ),
          ewmaDynamicWindowPassingOffenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_passing_offense_home
          ),
          ewmaDynamicWindowRushingDefenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_rushing_defense_home
          ),
          ewmaDynamicWindowPassingDefenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_passing_defense_home
          ),
          ewmaDynamicWindowEpaInterceptionOffenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_epa_interception_offense_home
          ),
          ewmaDynamicWindowEpaFumbleOffenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_epa_fumble_offense_home
          ),
          ewmaDynamicWindowEpaInterceptionDefenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_epa_interception_defense_home
          ),
          ewmaDynamicWindowEpaFumbleDefenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_epa_fumble_defense_home
          ),
          ewmaDynamicWindowThirdDownConversionRateOffenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_third_down_conversion_rate_offense_home
          ),
          ewmaDynamicWindowFourthDownConversionRateOffenseHome:
            parseFloatOrNull(
              record.ewma_dynamic_window_fourth_down_conversion_rate_offense_home
            ),
          ewmaDynamicWindowThirdDownConversionRateDefenseHome: parseFloatOrNull(
            record.ewma_dynamic_window_third_down_conversion_rate_defense_home
          ),
          ewmaDynamicWindowFourthDownConversionRateDefenseHome:
            parseFloatOrNull(
              record.ewma_dynamic_window_fourth_down_conversion_rate_defense_home
            ),
          ewmaDynamicWindowRushingOffenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_rushing_offense_away
          ),
          ewmaDynamicWindowPassingOffenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_passing_offense_away
          ),
          ewmaDynamicWindowRushingDefenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_rushing_defense_away
          ),
          ewmaDynamicWindowPassingDefenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_passing_defense_away
          ),
          ewmaDynamicWindowEpaInterceptionOffenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_epa_interception_offense_away
          ),
          ewmaDynamicWindowEpaFumbleOffenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_epa_fumble_offense_away
          ),
          ewmaDynamicWindowEpaInterceptionDefenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_epa_interception_defense_away
          ),
          ewmaDynamicWindowEpaFumbleDefenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_epa_fumble_defense_away
          ),
          ewmaDynamicWindowThirdDownConversionRateOffenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_third_down_conversion_rate_offense_away
          ),
          ewmaDynamicWindowFourthDownConversionRateOffenseAway:
            parseFloatOrNull(
              record.ewma_dynamic_window_fourth_down_conversion_rate_offense_away
            ),
          ewmaDynamicWindowThirdDownConversionRateDefenseAway: parseFloatOrNull(
            record.ewma_dynamic_window_third_down_conversion_rate_defense_away
          ),
          ewmaDynamicWindowFourthDownConversionRateDefenseAway:
            parseFloatOrNull(
              record.ewma_dynamic_window_fourth_down_conversion_rate_defense_away
            ),
          possessionRateHome: parseFloatOrNull(record.possession_rate_home),
          possessionRateAway: parseFloatOrNull(record.possession_rate_away),
        };
      })
      .filter(Boolean); // Remove any null entries

    // Insert all prediction data into the database in batches to avoid memory issues
    const BATCH_SIZE = 100;
    for (let i = 0; i < predictionRecords.length; i += BATCH_SIZE) {
      const batch = predictionRecords.slice(i, i + BATCH_SIZE);
      await db.insert(predictionData).values(batch);
      console.log(
        `Inserted batch ${i / BATCH_SIZE + 1} (${batch.length} records)`
      );
    }

    console.log(
      `Inserted ${predictionRecords.length} prediction records into the database`
    );
  } catch (error) {
    console.error("Error seeding prediction data from CSV:", error);
    throw error;
  }
}

async function main() {
  console.log("Seeding NFL prediction data from CSV...");

  try {
    await seedPredictionData();
    console.log("NFL prediction data seeded successfully.");
  } catch (error) {
    console.error("Error seeding prediction data: ", error);
    process.exit(1);
  }
}

main();

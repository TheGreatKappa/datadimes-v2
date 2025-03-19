import { db } from "@/db";
import { matches } from "@/db/schema";

// Define season start in UTC
const SEASON_START = new Date(Date.UTC(2025, 8, 4, 0, 0, 0));

// Helper function that maintains UTC
function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

// Function to create game time in UTC based on ET time
function createGameTime(
  baseDate: Date,
  hourET: number,
  minuteET: number = 0
): Date {
  // Extract the date components
  const year = baseDate.getUTCFullYear();
  const month = baseDate.getUTCMonth();
  const day = baseDate.getUTCDate();

  // Simple DST check (true for EDT, false for EST)
  // EDT: March to November (roughly)
  const isDST = month > 2 && month < 11;

  // Offset is 4 hours during EDT, 5 hours during EST
  const etToUtcOffset = isDST ? 4 : 5;

  // Convert ET time to UTC
  const hourUTC = hourET + etToUtcOffset;

  // Handle day rollover if UTC hour exceeds 24
  const dayAdjustment = Math.floor(hourUTC / 24);
  const adjustedHourUTC = hourUTC % 24;

  return new Date(
    Date.UTC(year, month, day + dayAdjustment, adjustedHourUTC, minuteET, 0)
  );
}

// Get the Thursday of week n (where n=1 is the first week)
function getWeekStartDate(weekNumber: number): Date {
  return addDays(SEASON_START, (weekNumber - 1) * 7);
}

async function seedFullSeason() {
  // Array to hold all matches
  const allMatches = [];

  // ================ WEEK 1 ================
  const week1Thursday = getWeekStartDate(1);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 19,
    awayTeamId: 22,
    week: 1,
    date: createGameTime(week1Thursday, 20, 20),
    status: "scheduled",
  });

  // Friday Night International (Brazil)
  allMatches.push({
    homeTeamId: 16,
    awayTeamId: 9,
    week: 1,
    date: createGameTime(addDays(week1Thursday, 1), 20, 20),
    status: "scheduled",
    stadium: "Corinthians Arena",
    city: "São Paulo",
  });

  // Sunday Early (1:00 PM ET)
  const week1SundayEarly = createGameTime(addDays(week1Thursday, 3), 13, 0);
  [
    { homeTeamId: 2, awayTeamId: 5 },
    { homeTeamId: 12, awayTeamId: 3 },
    { homeTeamId: 10, awayTeamId: 11 },
    { homeTeamId: 1, awayTeamId: 28 },
    { homeTeamId: 4, awayTeamId: 25 },
    { homeTeamId: 21, awayTeamId: 8 },
    { homeTeamId: 26, awayTeamId: 32 },
    { homeTeamId: 27, awayTeamId: 29 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 1,
      date: week1SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 15,
    awayTeamId: 7,
    week: 1,
    date: createGameTime(addDays(week1Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week1SundayLate = createGameTime(addDays(week1Thursday, 3), 16, 25);
  [
    { homeTeamId: 13, awayTeamId: 18 },
    { homeTeamId: 17, awayTeamId: 23 },
    { homeTeamId: 30, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 1,
      date: week1SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 14,
    awayTeamId: 20,
    week: 1,
    date: createGameTime(addDays(week1Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 24,
    awayTeamId: 6,
    week: 1,
    date: createGameTime(addDays(week1Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 2 ================
  const week2Thursday = getWeekStartDate(2);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 18,
    awayTeamId: 17,
    week: 2,
    date: createGameTime(week2Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week2SundayEarly = createGameTime(addDays(week2Thursday, 3), 13, 0);
  [
    { homeTeamId: 8, awayTeamId: 2 },
    { homeTeamId: 3, awayTeamId: 1 },
    { homeTeamId: 6, awayTeamId: 4 },
    { homeTeamId: 7, awayTeamId: 12 },
    { homeTeamId: 11, awayTeamId: 14 },
    { homeTeamId: 5, awayTeamId: 30 },
    { homeTeamId: 22, awayTeamId: 24 },
    { homeTeamId: 27, awayTeamId: 28 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 2,
      date: week2SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week2SundayEarlyLate = createGameTime(addDays(week2Thursday, 3), 13, 0);
  [
    { homeTeamId: 29, awayTeamId: 25 },
    { homeTeamId: 32, awayTeamId: 10 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 2,
      date: week2SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  const week2SundayLate = createGameTime(addDays(week2Thursday, 3), 16, 25);
  [
    { homeTeamId: 15, awayTeamId: 21 },
    { homeTeamId: 9, awayTeamId: 31 },
    { homeTeamId: 16, awayTeamId: 19 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 2,
      date: week2SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 23,
    awayTeamId: 26,
    week: 2,
    date: createGameTime(addDays(week2Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 20,
    awayTeamId: 13,
    week: 2,
    date: createGameTime(addDays(week2Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 3 ================
  const week3Thursday = getWeekStartDate(3);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 31,
    awayTeamId: 32,
    week: 3,
    date: createGameTime(week3Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week3SundayEarly = createGameTime(addDays(week3Thursday, 3), 13, 0);
  [
    { homeTeamId: 3, awayTeamId: 4 },
    { homeTeamId: 2, awayTeamId: 6 },
    { homeTeamId: 7, awayTeamId: 8 },
    { homeTeamId: 12, awayTeamId: 16 },
    { homeTeamId: 24, awayTeamId: 19 },
    { homeTeamId: 21, awayTeamId: 22 },
    { homeTeamId: 27, awayTeamId: 18 },
    { homeTeamId: 25, awayTeamId: 26 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 3,
      date: week3SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 11,
    week: 3,
    date: createGameTime(addDays(week3Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week3SundayLate = createGameTime(addDays(week3Thursday, 3), 16, 25);
  [
    { homeTeamId: 17, awayTeamId: 29 },
    { homeTeamId: 15, awayTeamId: 14 },
    { homeTeamId: 23, awayTeamId: 20 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 3,
      date: week3SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 1,
    awayTeamId: 5,
    week: 3,
    date: createGameTime(addDays(week3Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week3MondayNight = createGameTime(addDays(week3Thursday, 4), 20, 15);
  [
    { homeTeamId: 9, awayTeamId: 10 },
    { homeTeamId: 30, awayTeamId: 28 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 3,
      date: week3MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 4 ================

  const week4Thursday = getWeekStartDate(4);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 20,
    awayTeamId: 21,
    week: 4,
    date: createGameTime(week4Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - Dublin
  allMatches.push({
    homeTeamId: 8,
    awayTeamId: 23,
    week: 4,
    date: createGameTime(addDays(week4Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Croke Park",
    city: "Dublin",
  });

  // Sunday Early (1:00 PM ET)
  const week4SundayEarly = createGameTime(addDays(week4Thursday, 3), 13, 0);
  [
    { homeTeamId: 6, awayTeamId: 5 },
    { homeTeamId: 10, awayTeamId: 13 },
    { homeTeamId: 26, awayTeamId: 1 },
    { homeTeamId: 28, awayTeamId: 4 },
    { homeTeamId: 22, awayTeamId: 7 },
    { homeTeamId: 11, awayTeamId: 30 },
    { homeTeamId: 27, awayTeamId: 25 },
    { homeTeamId: 18, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 4,
      date: week4SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 29,
    awayTeamId: 12,
    week: 4,
    date: createGameTime(addDays(week4Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week4SundayLate = createGameTime(addDays(week4Thursday, 3), 16, 25);
  [
    { homeTeamId: 32, awayTeamId: 24 },
    { homeTeamId: 14, awayTeamId: 9 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 4,
      date: week4SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 19,
    awayTeamId: 17,
    week: 4,
    date: createGameTime(addDays(week4Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week4MondayNight = createGameTime(addDays(week4Thursday, 4), 20, 15);
  [
    { homeTeamId: 3, awayTeamId: 2 },
    { homeTeamId: 16, awayTeamId: 15 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 4,
      date: week4MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 5 ================

  const week5Thursday = getWeekStartDate(5);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 6,
    week: 5,
    date: createGameTime(week5Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - London
  allMatches.push({
    homeTeamId: 7,
    awayTeamId: 31,
    week: 5,
    date: createGameTime(addDays(week5Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Tottenham Hotspur Stadium",
    city: "London",
  });

  // Sunday Early (1:00 PM ET)
  const week5SundayEarly = createGameTime(addDays(week5Thursday, 3), 13, 0);
  [
    { homeTeamId: 12, awayTeamId: 10 },
    { homeTeamId: 5, awayTeamId: 3 },
    { homeTeamId: 2, awayTeamId: 16 },
    { homeTeamId: 4, awayTeamId: 26 },
    { homeTeamId: 17, awayTeamId: 20 },
    { homeTeamId: 24, awayTeamId: 21 },
    { homeTeamId: 28, awayTeamId: 25 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 5,
      date: week5SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week5SundayEarlyLate = createGameTime(addDays(week5Thursday, 3), 16, 5);
  [
    { homeTeamId: 29, awayTeamId: 11 },
    { homeTeamId: 30, awayTeamId: 27 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 5,
      date: week5SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  const week5SundayLate = createGameTime(addDays(week5Thursday, 3), 16, 25);
  [
    { homeTeamId: 15, awayTeamId: 18 },
    { homeTeamId: 32, awayTeamId: 9 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 5,
      date: week5SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 14,
    awayTeamId: 22,
    week: 5,
    date: createGameTime(addDays(week5Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 1,
    awayTeamId: 19,
    week: 5,
    date: createGameTime(addDays(week5Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 6 ================

  const week6Thursday = getWeekStartDate(6);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 11,
    awayTeamId: 12,
    week: 6,
    date: createGameTime(week6Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - London
  allMatches.push({
    homeTeamId: 4,
    awayTeamId: 13,
    week: 6,
    date: createGameTime(addDays(week6Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Tottenham Hotspur Stadium",
    city: "London",
  });

  // Sunday Early (1:00 PM ET)
  const week6SundayEarly = createGameTime(addDays(week6Thursday, 3), 13, 0);
  [
    { homeTeamId: 25, awayTeamId: 1 },
    { homeTeamId: 2, awayTeamId: 28 },
    { homeTeamId: 6, awayTeamId: 29 },
    { homeTeamId: 8, awayTeamId: 32 },
    { homeTeamId: 18, awayTeamId: 14 },
    { homeTeamId: 27, awayTeamId: 26 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 6,
      date: week6SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 9,
    awayTeamId: 15,
    week: 6,
    date: createGameTime(addDays(week6Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week6SundayLate = createGameTime(addDays(week6Thursday, 3), 16, 25);
  [
    { homeTeamId: 16, awayTeamId: 10 },
    { homeTeamId: 17, awayTeamId: 24 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 6,
      date: week6SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 20,
    awayTeamId: 19,
    week: 6,
    date: createGameTime(addDays(week6Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 23,
    awayTeamId: 5,
    week: 6,
    date: createGameTime(addDays(week6Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 7 ================

  const week7Thursday = getWeekStartDate(7);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 1,
    awayTeamId: 2,
    week: 7,
    date: createGameTime(week7Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - London
  allMatches.push({
    homeTeamId: 11,
    awayTeamId: 26,
    week: 7,
    date: createGameTime(addDays(week7Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Wembley Stadium",
    city: "London",
  });

  // Sunday Early (1:00 PM ET)
  const week7SundayEarly = createGameTime(addDays(week7Thursday, 3), 13, 0);
  [
    { homeTeamId: 10, awayTeamId: 15 },
    { homeTeamId: 3, awayTeamId: 25 },
    { homeTeamId: 5, awayTeamId: 21 },
    { homeTeamId: 7, awayTeamId: 24 },
    { homeTeamId: 19, awayTeamId: 18 },
    { homeTeamId: 22, awayTeamId: 23 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 7,
      date: week7SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 32,
    awayTeamId: 29,
    week: 7,
    date: createGameTime(addDays(week7Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week7SundayLate = createGameTime(addDays(week7Thursday, 3), 16, 25);
  [
    { homeTeamId: 12, awayTeamId: 9 },
    { homeTeamId: 20, awayTeamId: 17 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 7,
      date: week7SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 31,
    awayTeamId: 30,
    week: 7,
    date: createGameTime(addDays(week7Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 16,
    awayTeamId: 8,
    week: 7,
    date: createGameTime(addDays(week7Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 8 ================

  const week8Thursday = getWeekStartDate(8);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 24,
    awayTeamId: 5,
    week: 8,
    date: createGameTime(week8Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week8SundayEarly = createGameTime(addDays(week8Thursday, 3), 13, 0);
  [
    { homeTeamId: 4, awayTeamId: 7 },
    { homeTeamId: 6, awayTeamId: 3 },
    { homeTeamId: 8, awayTeamId: 10 },
    { homeTeamId: 1, awayTeamId: 27 },
    { homeTeamId: 25, awayTeamId: 2 },
    { homeTeamId: 21, awayTeamId: 18 },
    { homeTeamId: 28, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 8,
      date: week8SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 29,
    awayTeamId: 23,
    week: 8,
    date: createGameTime(addDays(week8Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week8SundayLate = createGameTime(addDays(week8Thursday, 3), 16, 25);
  [
    { homeTeamId: 20, awayTeamId: 22 },
    { homeTeamId: 13, awayTeamId: 16 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 8,
      date: week8SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 17,
    awayTeamId: 14,
    week: 8,
    date: createGameTime(addDays(week8Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 32,
    awayTeamId: 30,
    week: 8,
    date: createGameTime(addDays(week8Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 9 ================

  const week9Thursday = getWeekStartDate(9);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 25,
    awayTeamId: 28,
    week: 9,
    date: createGameTime(week9Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week9SundayEarly = createGameTime(addDays(week9Thursday, 3), 13, 0);
  [
    { homeTeamId: 8, awayTeamId: 7 },
    { homeTeamId: 5, awayTeamId: 4 },
    { homeTeamId: 3, awayTeamId: 15 },
    { homeTeamId: 10, awayTeamId: 29 },
    { homeTeamId: 2, awayTeamId: 27 },
    { homeTeamId: 11, awayTeamId: 32 },
    { homeTeamId: 18, awayTeamId: 20 },
    { homeTeamId: 22, awayTeamId: 17 },
    { homeTeamId: 26, awayTeamId: 30 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 9,
      date: week9SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 12,
    week: 9,
    date: createGameTime(addDays(week9Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week9SundayLate = createGameTime(addDays(week9Thursday, 3), 16, 25);
  [
    { homeTeamId: 31, awayTeamId: 21 },
    { homeTeamId: 16, awayTeamId: 24 },
    { homeTeamId: 23, awayTeamId: 6 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 9,
      date: week9SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 9,
    awayTeamId: 1,
    week: 9,
    date: createGameTime(addDays(week9Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 14,
    awayTeamId: 19,
    week: 9,
    date: createGameTime(addDays(week9Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 10 ================

  const week10Thursday = getWeekStartDate(10);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 27,
    awayTeamId: 31,
    week: 10,
    date: createGameTime(week10Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - Berlin
  allMatches.push({
    homeTeamId: 10,
    awayTeamId: 25,
    week: 10,
    date: createGameTime(addDays(week10Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Olympic Stadium",
    city: "Berlin",
  });

  // Sunday Early (1:00 PM ET)
  const week10SundayEarly = createGameTime(addDays(week10Thursday, 3), 13, 0);
  [
    { homeTeamId: 4, awayTeamId: 1 },
    { homeTeamId: 26, awayTeamId: 2 },
    { homeTeamId: 21, awayTeamId: 7 },
    { homeTeamId: 28, awayTeamId: 19 },
    { homeTeamId: 20, awayTeamId: 32 },
    { homeTeamId: 23, awayTeamId: 22 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 10,
      date: week10SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week10SundayEarlyLate = createGameTime(
    addDays(week10Thursday, 3),
    16,
    5
  );
  [
    { homeTeamId: 15, awayTeamId: 12 },
    { homeTeamId: 30, awayTeamId: 29 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 10,
      date: week10SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  const week10SundayLate = createGameTime(addDays(week10Thursday, 3), 16, 25);
  [
    { homeTeamId: 9, awayTeamId: 13 },
    { homeTeamId: 14, awayTeamId: 5 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 10,
      date: week10SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 8,
    awayTeamId: 24,
    week: 10,
    date: createGameTime(addDays(week10Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week10MondayNight = createGameTime(addDays(week10Thursday, 4), 20, 15);
  [
    { homeTeamId: 3, awayTeamId: 18 },
    { homeTeamId: 6, awayTeamId: 11 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 10,
      date: week10MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 11 ================

  const week11Thursday = getWeekStartDate(11);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 30,
    awayTeamId: 9,
    week: 11,
    date: createGameTime(week11Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (9:30 AM ET) - Madrid
  allMatches.push({
    homeTeamId: 2,
    awayTeamId: 20,
    week: 11,
    date: createGameTime(addDays(week11Thursday, 3), 9, 30),
    status: "scheduled",
    stadium: "Santiago Bernabéu Stadium",
    city: "Madrid",
  });

  // Sunday Early (1:00 PM ET)
  const week11SundayEarly = createGameTime(addDays(week11Thursday, 3), 13, 0);
  [
    { homeTeamId: 3, awayTeamId: 8 },
    { homeTeamId: 11, awayTeamId: 4 },
    { homeTeamId: 12, awayTeamId: 32 },
    { homeTeamId: 6, awayTeamId: 21 },
    { homeTeamId: 18, awayTeamId: 16 },
    { homeTeamId: 19, awayTeamId: 13 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 11,
      date: week11SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 31,
    awayTeamId: 26,
    week: 11,
    date: createGameTime(addDays(week11Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week11SundayLate = createGameTime(addDays(week11Thursday, 3), 16, 25);
  [
    { homeTeamId: 27, awayTeamId: 28 },
    { homeTeamId: 1, awayTeamId: 14 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 11,
      date: week11SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 15,
    awayTeamId: 17,
    week: 11,
    date: createGameTime(addDays(week11Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week11MondayNight = createGameTime(addDays(week11Thursday, 4), 20, 15);
  [
    { homeTeamId: 5, awayTeamId: 22 },
    { homeTeamId: 7, awayTeamId: 23 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 11,
      date: week11MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 12 ================
  const week12Thursday = getWeekStartDate(12);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 4,
    awayTeamId: 3,
    week: 12,
    date: createGameTime(week12Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week12SundayEarly = createGameTime(addDays(week12Thursday, 3), 13, 0);
  [
    { homeTeamId: 7, awayTeamId: 6 },
    { homeTeamId: 9, awayTeamId: 12 },
    { homeTeamId: 11, awayTeamId: 16 },
    { homeTeamId: 19, awayTeamId: 21 },
    { homeTeamId: 22, awayTeamId: 18 },
    { homeTeamId: 26, awayTeamId: 27 },
    { homeTeamId: 25, awayTeamId: 30 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 12,
      date: week12SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 17,
    week: 12,
    date: createGameTime(addDays(week12Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week12SundayLate = createGameTime(addDays(week12Thursday, 3), 16, 25);
  [
    { homeTeamId: 14, awayTeamId: 15 },
    { homeTeamId: 23, awayTeamId: 24 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 12,
      date: week12SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 5,
    awayTeamId: 8,
    week: 12,
    date: createGameTime(addDays(week12Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week12MondayNight = createGameTime(addDays(week12Thursday, 4), 20, 15);
  [
    { homeTeamId: 28, awayTeamId: 29 },
    { homeTeamId: 10, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 12,
      date: week12MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 13 ================

  const week13Thursday = getWeekStartDate(13);

  // Thanksgiving Games (3 games)
  allMatches.push({
    homeTeamId: 22,
    awayTeamId: 21,
    week: 13,
    date: createGameTime(week13Thursday, 12, 30),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 17,
    awayTeamId: 19,
    week: 13,
    date: createGameTime(week13Thursday, 16, 30),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 16,
    awayTeamId: 14,
    week: 13,
    date: createGameTime(week13Thursday, 20, 20),
    status: "scheduled",
  });

  // Black Friday
  allMatches.push({
    homeTeamId: 8,
    awayTeamId: 6,
    week: 13,
    date: createGameTime(addDays(week13Thursday, 1), 15, 0),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week13SundayEarly = createGameTime(addDays(week13Thursday, 3), 13, 0);
  [
    { homeTeamId: 1, awayTeamId: 3 },
    { homeTeamId: 5, awayTeamId: 7 },
    { homeTeamId: 12, awayTeamId: 27 },
    { homeTeamId: 9, awayTeamId: 28 },
    { homeTeamId: 20, awayTeamId: 18 },
    { homeTeamId: 24, awayTeamId: 25 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 13,
      date: week13SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week13SundayEarlyLate = createGameTime(
    addDays(week13Thursday, 3),
    16,
    5
  );
  [
    { homeTeamId: 15, awayTeamId: 11 },
    { homeTeamId: 29, awayTeamId: 26 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 13,
      date: week13SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  const week13SundayLate = createGameTime(addDays(week13Thursday, 3), 16, 25);
  [
    { homeTeamId: 30, awayTeamId: 10 },
    { homeTeamId: 32, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 13,
      date: week13SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 23,
    week: 13,
    date: createGameTime(addDays(week13Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 2,
    awayTeamId: 4,
    week: 13,
    date: createGameTime(addDays(week13Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 14 ================

  const week14Thursday = getWeekStartDate(14);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 21,
    awayTeamId: 17,
    week: 14,
    date: createGameTime(week14Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week14SundayEarly = createGameTime(addDays(week14Thursday, 3), 13, 0);
  [
    { homeTeamId: 2, awayTeamId: 1 },
    { homeTeamId: 4, awayTeamId: 8 },
    { homeTeamId: 6, awayTeamId: 7 },
    { homeTeamId: 11, awayTeamId: 10 },
    { homeTeamId: 27, awayTeamId: 3 },
    { homeTeamId: 23, awayTeamId: 19 },
    { homeTeamId: 24, awayTeamId: 20 },
    { homeTeamId: 25, awayTeamId: 32 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 14,
      date: week14SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week14SundayEarlyLate = createGameTime(
    addDays(week14Thursday, 3),
    16,
    5
  );
  [
    { homeTeamId: 9, awayTeamId: 29 },
    { homeTeamId: 31, awayTeamId: 12 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 14,
      date: week14SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  const week14SundayLate = createGameTime(addDays(week14Thursday, 3), 16, 25);
  [
    { homeTeamId: 15, awayTeamId: 16 },
    { homeTeamId: 14, awayTeamId: 13 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 14,
      date: week14SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 28,
    awayTeamId: 26,
    week: 14,
    date: createGameTime(addDays(week14Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 30,
    awayTeamId: 22,
    week: 14,
    date: createGameTime(addDays(week14Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 15 ================

  const week15Thursday = getWeekStartDate(15);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 15,
    week: 15,
    date: createGameTime(week15Thursday, 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week15SundayEarly = createGameTime(addDays(week15Thursday, 3), 13, 0);
  [
    { homeTeamId: 8, awayTeamId: 5 },
    { homeTeamId: 7, awayTeamId: 2 },
    { homeTeamId: 10, awayTeamId: 9 },
    { homeTeamId: 12, awayTeamId: 14 },
    { homeTeamId: 3, awayTeamId: 26 },
    { homeTeamId: 27, awayTeamId: 4 },
    { homeTeamId: 25, awayTeamId: 20 },
    { homeTeamId: 18, awayTeamId: 24 },
    { homeTeamId: 22, awayTeamId: 28 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 15,
      date: week15SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  allMatches.push({
    homeTeamId: 31,
    awayTeamId: 11,
    week: 15,
    date: createGameTime(addDays(week15Thursday, 3), 16, 5),
    status: "scheduled",
  });

  // Sunday Late (4:25 PM ET)
  const week15SundayLate = createGameTime(addDays(week15Thursday, 3), 16, 25);
  [
    { homeTeamId: 17, awayTeamId: 16 },
    { homeTeamId: 19, awayTeamId: 30 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 15,
      date: week15SundayLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 21,
    awayTeamId: 23,
    week: 15,
    date: createGameTime(addDays(week15Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  const week15MondayNight = createGameTime(addDays(week15Thursday, 4), 20, 15);
  [
    { homeTeamId: 1, awayTeamId: 6 },
    { homeTeamId: 32, awayTeamId: 29 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 15,
      date: week15MondayNight,
      status: "scheduled",
    });
  });

  // ================ WEEK 16 ================

  const week16Thursday = getWeekStartDate(16);

  // Thursday Night Kickoff
  allMatches.push({
    homeTeamId: 26,
    awayTeamId: 25,
    week: 16,
    date: createGameTime(week16Thursday, 20, 20),
    status: "scheduled",
  });

  // Saturday games (3 games)
  allMatches.push({
    homeTeamId: 4,
    awayTeamId: 17,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 2), 13, 0),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 22,
    awayTeamId: 8,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 2), 16, 30),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 19,
    awayTeamId: 15,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 2), 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week16SundayEarly = createGameTime(addDays(week16Thursday, 3), 13, 0);
  [
    { homeTeamId: 7, awayTeamId: 1 },
    { homeTeamId: 10, awayTeamId: 2 },
    { homeTeamId: 5, awayTeamId: 6 },
    { homeTeamId: 11, awayTeamId: 9 },
    { homeTeamId: 12, awayTeamId: 30 },
    { homeTeamId: 18, awayTeamId: 23 },
    { homeTeamId: 21, awayTeamId: 24 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 16,
      date: week16SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week16SundayEarlyLate = createGameTime(
    addDays(week16Thursday, 3),
    16,
    5
  );
  [
    { homeTeamId: 32, awayTeamId: 27 },
    { homeTeamId: 29, awayTeamId: 31 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 16,
      date: week16SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Late (4:25 PM ET)
  allMatches.push({
    homeTeamId: 28,
    awayTeamId: 3,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 3), 16, 25),
    status: "scheduled",
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 16,
    awayTeamId: 20,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 13,
    awayTeamId: 14,
    week: 16,
    date: createGameTime(addDays(week16Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 17 ================

  const week17Thursday = getWeekStartDate(17);

  // Christmas Day (3 games)
  allMatches.push({
    homeTeamId: 6,
    awayTeamId: 22,
    week: 17,
    date: createGameTime(week17Thursday, 13, 0),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 8,
    awayTeamId: 1,
    week: 17,
    date: createGameTime(week17Thursday, 16, 30),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 24,
    awayTeamId: 23,
    week: 17,
    date: createGameTime(week17Thursday, 20, 20),
    status: "scheduled",
  });

  // Saturday games (3 games)

  allMatches.push({
    homeTeamId: 3,
    awayTeamId: 7,
    week: 17,
    date: createGameTime(addDays(week17Thursday, 2), 13, 0),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 14,
    awayTeamId: 10,
    week: 17,
    date: createGameTime(addDays(week17Thursday, 2), 16, 30),
    status: "scheduled",
  });

  allMatches.push({
    homeTeamId: 18,
    awayTeamId: 19,
    week: 17,
    date: createGameTime(addDays(week17Thursday, 2), 20, 20),
    status: "scheduled",
  });

  // Sunday Early (1:00 PM ET)
  const week17SundayEarly = createGameTime(addDays(week17Thursday, 3), 13, 0);
  [
    { homeTeamId: 20, awayTeamId: 15 },
    { homeTeamId: 4, awayTeamId: 2 },
    { homeTeamId: 12, awayTeamId: 11 },
    { homeTeamId: 26, awayTeamId: 17 },
    { homeTeamId: 21, awayTeamId: 27 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 17,
      date: week17SundayEarly,
      status: "scheduled",
    });
  });

  // Sunday Early Late (4:05 PM ET)
  const week17SundayEarlyLate = createGameTime(
    addDays(week17Thursday, 3),
    16,
    5
  );
  [
    { homeTeamId: 32, awayTeamId: 28 },
    { homeTeamId: 29, awayTeamId: 30 },
    { homeTeamId: 16, awayTeamId: 13 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 17,
      date: week17SundayEarlyLate,
      status: "scheduled",
    });
  });

  // Sunday Night (8:20 PM ET)
  allMatches.push({
    homeTeamId: 5,
    awayTeamId: 9,
    week: 17,
    date: createGameTime(addDays(week17Thursday, 3), 20, 20),
    status: "scheduled",
  });

  // Monday Night (8:15 PM ET)
  allMatches.push({
    homeTeamId: 31,
    awayTeamId: 25,
    week: 17,
    date: createGameTime(addDays(week17Thursday, 4), 20, 15),
    status: "scheduled",
  });

  // ================ WEEK 18 ================

  // These matchups are TBD based on season results.
  const week18Thursday = getWeekStartDate(18);
  const seasonEndSunday = createGameTime(addDays(week18Thursday, 3), 13, 0); // Sunday of Week 18
  const TBD_DATE = seasonEndSunday;

  [
    { homeTeamId: 1, awayTeamId: 4 },
    { homeTeamId: 2, awayTeamId: 3 },
    { homeTeamId: 7, awayTeamId: 5 },
    { homeTeamId: 6, awayTeamId: 8 },
    { homeTeamId: 9, awayTeamId: 11 },
    { homeTeamId: 10, awayTeamId: 12 },
    { homeTeamId: 15, awayTeamId: 13 },
    { homeTeamId: 14, awayTeamId: 16 },
    { homeTeamId: 17, awayTeamId: 18 },
    { homeTeamId: 19, awayTeamId: 20 },
    { homeTeamId: 23, awayTeamId: 21 },
    { homeTeamId: 24, awayTeamId: 22 },
    { homeTeamId: 25, awayTeamId: 27 },
    { homeTeamId: 26, awayTeamId: 28 },
    { homeTeamId: 31, awayTeamId: 29 },
    { homeTeamId: 30, awayTeamId: 32 },
  ].forEach((game) => {
    allMatches.push({
      ...game,
      week: 18,
      date: TBD_DATE, // TBD date
      status: "TBD", // Use a different status to indicate these are pending scheduling
    });
  });

  // Insert all games into the database
  await db.insert(matches).values(allMatches);
}

async function main() {
  console.log("Seeding full NFL season schedule...");
  console.log(getWeekStartDate(1));
  console.log(getWeekStartDate(2));

  try {
    await seedFullSeason();
    console.log("Full season schedule seeded successfully.");
  } catch (error) {
    console.error("Error seeding schedule: ", error);
    process.exit(1);
  }
}

main();

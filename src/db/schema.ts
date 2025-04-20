import {
  integer,
  foreignKey,
  primaryKey,
  pgTable,
  serial,
  varchar,
  timestamp,
  text,
  numeric,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clerkID: text("clerk_id").notNull().unique(),
    name: text("name").notNull(),
    imageUrl: text("image_url").notNull(),
    favoriteTeamId: integer("favorite_team_id").references(() => teams.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("clerk_id_idx").on(t.clerkID),
    foreignKey({
      columns: [t.favoriteTeamId],
      foreignColumns: [teams.id],
      name: "user_favorite_team_fk",
    }),
  ]
);

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  abbreviation: varchar("abbreviation", { length: 10 }).notNull(),
  conference: varchar("conference", { length: 3 }).notNull(), // AFC or NFC
  division: varchar("division", { length: 10 }).notNull(), // East, West, North, South
  primaryColor: varchar("primary_color", { length: 7 }).notNull(),
  secondaryColor: varchar("secondary_color", { length: 7 }).notNull(),
  stadium: varchar("stadium", { length: 100 }).notNull(),
});

export const matches = pgTable(
  "matches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    homeTeamId: integer("home_team_id")
      .notNull()
      .references(() => teams.id),
    awayTeamId: integer("away_team_id")
      .notNull()
      .references(() => teams.id),
    week: integer("week").notNull(),
    date: timestamp("date").notNull(),
    stadium: varchar("stadium", { length: 100 }),
    city: varchar("city", { length: 100 }),
    status: varchar("status", { length: 20 }).notNull().default("scheduled"), // scheduled, in_progress, completed
    homeScore: integer("home_score"),
    awayScore: integer("away_score"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.homeTeamId],
      foreignColumns: [teams.id],
      name: "match_home_team_fk",
    }),
    foreignKey({
      columns: [t.awayTeamId],
      foreignColumns: [teams.id],
      name: "match_away_team_fk",
    }),
  ]
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    content: text("content").notNull(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references(() => comments.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.matchId],
      foreignColumns: [matches.id],
      name: "comment_match_fk",
    }),
    foreignKey({
      columns: [t.userId],
      foreignColumns: [users.id],
      name: "comment_user_fk",
    }),
    foreignKey({
      columns: [t.parentId],
      foreignColumns: [t.id],
      name: "comment_parent_fk",
    }),
  ]
);

export const predictionData = pgTable("prediction_data", {
  id: serial("id").primaryKey(),
  season: integer("season").notNull(),
  week: integer("week").notNull(),
  homeTeamId: integer("home_team_id")
    .notNull()
    .references(() => teams.id),
  awayTeamId: integer("away_team_id")
    .notNull()
    .references(() => teams.id),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  homeTeamWin: integer("home_team_win"),

  // EPA and other metrics
  ewmaDynamicWindowRushingOffenseHome: numeric(
    "ewma_dynamic_window_rushing_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowPassingOffenseHome: numeric(
    "ewma_dynamic_window_passing_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowRushingDefenseHome: numeric(
    "ewma_dynamic_window_rushing_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowPassingDefenseHome: numeric(
    "ewma_dynamic_window_passing_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaInterceptionOffenseHome: numeric(
    "ewma_dynamic_window_epa_interception_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaFumbleOffenseHome: numeric(
    "ewma_dynamic_window_epa_fumble_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaInterceptionDefenseHome: numeric(
    "ewma_dynamic_window_epa_interception_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaFumbleDefenseHome: numeric(
    "ewma_dynamic_window_epa_fumble_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowThirdDownConversionRateOffenseHome: numeric(
    "ewma_dynamic_window_third_down_conversion_rate_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowFourthDownConversionRateOffenseHome: numeric(
    "ewma_dynamic_window_fourth_down_conversion_rate_offense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowThirdDownConversionRateDefenseHome: numeric(
    "ewma_dynamic_window_third_down_conversion_rate_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowFourthDownConversionRateDefenseHome: numeric(
    "ewma_dynamic_window_fourth_down_conversion_rate_defense_home",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowRushingOffenseAway: numeric(
    "ewma_dynamic_window_rushing_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowPassingOffenseAway: numeric(
    "ewma_dynamic_window_passing_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowRushingDefenseAway: numeric(
    "ewma_dynamic_window_rushing_defense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowPassingDefenseAway: numeric(
    "ewma_dynamic_window_passing_defense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaInterceptionOffenseAway: numeric(
    "ewma_dynamic_window_epa_interception_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaFumbleOffenseAway: numeric(
    "ewma_dynamic_window_epa_fumble_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaInterceptionDefenseAway: numeric(
    "ewma_dynamic_window_epa_interception_defense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowEpaFumbleDefenseAway: numeric(
    "ewma_dynamic_window_epa_fumble_defense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowThirdDownConversionRateOffenseAway: numeric(
    "ewma_dynamic_window_third_down_conversion_rate_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowFourthDownConversionRateOffenseAway: numeric(
    "ewma_dynamic_window_fourth_down_conversion_rate_offense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowThirdDownConversionRateDefenseAway: numeric(
    "ewma_dynamic_window_third_down_conversion_rate_defense_away",
    { precision: 10, scale: 6 }
  ),
  ewmaDynamicWindowFourthDownConversionRateDefenseAway: numeric(
    "ewma_dynamic_window_fourth_down_conversion_rate_defense_away",
    { precision: 10, scale: 6 }
  ),
  possessionRateHome: numeric("possession_rate_home", {
    precision: 10,
    scale: 6,
  }),
  possessionRateAway: numeric("possession_rate_away", {
    precision: 10,
    scale: 6,
  }),
});

export const predictions = pgTable(
  "predictions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    homeTeamId: integer("home_team_id")
      .notNull()
      .references(() => teams.id),
    awayTeamId: integer("away_team_id")
      .notNull()
      .references(() => teams.id),
    homeWinProbability: numeric("home_win_probability", {
      precision: 5,
      scale: 2,
    }).notNull(),
    awayWinProbability: numeric("away_win_probability", {
      precision: 5,
      scale: 2,
    }).notNull(),
    predictedWinner: integer("predicted_winner")
      .notNull()
      .references(() => teams.id),
    upvotes: integer("upvotes").default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.matchId],
      foreignColumns: [matches.id],
      name: "prediction_match_fk",
    }),
    foreignKey({
      columns: [t.homeTeamId],
      foreignColumns: [teams.id],
      name: "prediction_home_team_fk",
    }),
    foreignKey({
      columns: [t.awayTeamId],
      foreignColumns: [teams.id],
      name: "prediction_away_team_fk",
    }),
    foreignKey({
      columns: [t.predictedWinner],
      foreignColumns: [teams.id],
      name: "prediction_winner_team_fk",
    }),
  ]
);

export const userVotes = pgTable(
  "user_votes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    predictionId: uuid("prediction_id")
      .notNull()
      .references(() => predictions.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.predictionId] }),
  })
);

export const commentsRelations = relations(comments, ({ one, many }) => ({
  match: one(matches, {
    fields: [comments.matchId],
    references: [matches.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "parentComment",
  }),
  replies: many(comments, { relationName: "parentComment" }),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  favoriteTeam: one(teams, {
    fields: [users.favoriteTeamId],
    references: [teams.id],
  }),
  comments: many(comments),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  users: many(users),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  homeTeam: one(teams, {
    fields: [matches.homeTeamId],
    references: [teams.id],
    relationName: "homeTeam",
  }),
  awayTeam: one(teams, {
    fields: [matches.awayTeamId],
    references: [teams.id],
    relationName: "awayTeam",
  }),
  comments: many(comments),
}));

export const predictionDataRelations = relations(predictionData, ({ one }) => ({
  homeTeam: one(teams, {
    fields: [predictionData.homeTeamId],
    references: [teams.id],
    relationName: "predictionDataHomeTeam",
  }),
  awayTeam: one(teams, {
    fields: [predictionData.awayTeamId],
    references: [teams.id],
    relationName: "predictionDataAwayTeam",
  }),
}));

export const predictionsRelations = relations(predictions, ({ one }) => ({
  match: one(matches, {
    fields: [predictions.matchId],
    references: [matches.id],
  }),
  homeTeam: one(teams, {
    fields: [predictions.homeTeamId],
    references: [teams.id],
    relationName: "predictionHomeTeam",
  }),
  awayTeam: one(teams, {
    fields: [predictions.awayTeamId],
    references: [teams.id],
    relationName: "predictionAwayTeam",
  }),
  predictedWinner: one(teams, {
    fields: [predictions.predictedWinner],
    references: [teams.id],
    relationName: "predictionWinner",
  }),
}));

export const userVotesRelations = relations(userVotes, ({ one }) => ({
  user: one(users, {
    fields: [userVotes.userId],
    references: [users.id],
  }),
  prediction: one(predictions, {
    fields: [userVotes.predictionId],
    references: [predictions.id],
  }),
}));

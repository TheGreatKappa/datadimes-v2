import {
  integer,
  foreignKey,
  pgTable,
  serial,
  varchar,
  timestamp,
  text,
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

export const usersRelations = relations(users, ({ one }) => ({
  favoriteTeam: one(teams, {
    fields: [users.favoriteTeamId],
    references: [teams.id],
  }),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  users: many(users),
}));

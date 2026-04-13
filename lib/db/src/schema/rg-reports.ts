import { pgTable, serial, integer, varchar, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { rgPlayers } from "./rg-players";

export const rgReportCategoryEnum = pgEnum("rg_report_category", [
  "aggression",
  "distress",
  "borrowing_money",
  "third_party_funds",
  "loss_chasing",
  "unusual_behavior",
  "external_alert",
  "family_report",
]);

export const rgReports = pgTable("rg_reports", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => rgPlayers.id),
  staffName: varchar("staff_name", { length: 100 }).notNull(),
  category: rgReportCategoryEnum("category").notNull(),
  severity: integer("severity").notNull(),
  confidence: integer("confidence").notNull(),
  notes: varchar("notes", { length: 1000 }).notNull(),
  scoreDelta: numeric("score_delta", { precision: 5, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

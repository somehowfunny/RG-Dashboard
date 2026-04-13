import { pgTable, serial, integer, varchar, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { rgPlayers } from "./rg-players";
import { rgRiskTierEnum } from "./rg-players";

export const rgAlertStatusEnum = pgEnum("rg_alert_status", ["active", "acknowledged", "resolved"]);

export const rgAlerts = pgTable("rg_alerts", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => rgPlayers.id),
  riskTier: rgRiskTierEnum("risk_tier").notNull(),
  riskScore: numeric("risk_score", { precision: 5, scale: 2 }).notNull(),
  message: varchar("message", { length: 500 }).notNull(),
  drivers: varchar("drivers", { length: 500 }).notNull().default(""),
  status: rgAlertStatusEnum("status").notNull().default("active"),
  acknowledgedBy: varchar("acknowledged_by", { length: 100 }),
  acknowledgedNotes: varchar("acknowledged_notes", { length: 500 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  acknowledgedAt: timestamp("acknowledged_at"),
});

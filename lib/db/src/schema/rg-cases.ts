import { pgTable, serial, integer, varchar, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { rgPlayers } from "./rg-players";
import { rgRiskTierEnum } from "./rg-players";

export const rgCaseStatusEnum = pgEnum("rg_case_status", ["open", "in_progress", "resolved", "escalated"]);
export const rgInterventionTypeEnum = pgEnum("rg_intervention_type", [
  "monitoring",
  "conversation",
  "limits_offered",
  "cooling_off",
  "exclusion",
]);

export const rgCases = pgTable("rg_cases", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => rgPlayers.id),
  riskTier: rgRiskTierEnum("risk_tier").notNull(),
  riskScore: numeric("risk_score", { precision: 5, scale: 2 }).notNull(),
  status: rgCaseStatusEnum("status").notNull().default("open"),
  interventionType: rgInterventionTypeEnum("intervention_type").notNull(),
  assignedTo: varchar("assigned_to", { length: 100 }),
  notes: varchar("notes", { length: 1000 }),
  openedAt: timestamp("opened_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

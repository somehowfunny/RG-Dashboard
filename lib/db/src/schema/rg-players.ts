import { pgTable, serial, varchar, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const rgRiskTierEnum = pgEnum("rg_risk_tier", ["normal", "watch", "at_risk", "high_risk", "critical"]);
export const rgMonitoringLevelEnum = pgEnum("rg_monitoring_level", ["passive", "flagged", "enhanced", "excluded"]);

export const rgPlayers = pgTable("rg_players", {
  id: serial("id").primaryKey(),
  loyaltyCardId: varchar("loyalty_card_id", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  age: integer("age").notNull(),
  riskScore: numeric("risk_score", { precision: 5, scale: 2 }).notNull().default("0"),
  riskTier: rgRiskTierEnum("risk_tier").notNull().default("normal"),
  monitoringLevel: rgMonitoringLevelEnum("monitoring_level").notNull().default("passive"),
  visitsThisMonth: integer("visits_this_month").notNull().default(0),
  avgSessionHours: numeric("avg_session_hours", { precision: 4, scale: 2 }).notNull().default("0"),
  behavioralScore: numeric("behavioral_score", { precision: 5, scale: 2 }).notNull().default("0"),
  financialScore: numeric("financial_score", { precision: 5, scale: 2 }).notNull().default("0"),
  socialScore: numeric("social_score", { precision: 5, scale: 2 }).notNull().default("0"),
  externalScore: numeric("external_score", { precision: 5, scale: 2 }).notNull().default("0"),
  aiAnomalyScore: numeric("ai_anomaly_score", { precision: 5, scale: 2 }).notNull().default("0"),
  humanInputScore: numeric("human_input_score", { precision: 5, scale: 2 }).notNull().default("0"),
  stabilityScore: numeric("stability_score", { precision: 5, scale: 2 }).notNull().default("0"),
  topDrivers: varchar("top_drivers", { length: 500 }).notNull().default(""),
  lastSeen: timestamp("last_seen").notNull().defaultNow(),
  flaggedAt: timestamp("flagged_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

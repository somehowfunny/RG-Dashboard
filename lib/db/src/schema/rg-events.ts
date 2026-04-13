import { pgTable, serial, integer, varchar, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { rgPlayers } from "./rg-players";

export const rgEventTypeEnum = pgEnum("rg_event_type", [
  "session_start",
  "session_end",
  "bet_placed",
  "staff_report",
  "alert_triggered",
  "intervention",
  "external_alert",
  "score_change",
]);

export const rgEvents = pgTable("rg_events", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => rgPlayers.id),
  eventType: rgEventTypeEnum("event_type").notNull(),
  category: varchar("category", { length: 50 }),
  description: varchar("description", { length: 500 }).notNull(),
  severity: integer("severity"),
  scoreDelta: numeric("score_delta", { precision: 5, scale: 2 }),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

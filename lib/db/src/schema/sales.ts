import { pgTable, serial, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const saleStatusEnum = pgEnum("sale_status", ["completed", "pending", "refunded", "failed"]);

export const salesTable = pgTable("sales", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull(),
  customerName: text("customer_name").notNull(),
  product: text("product").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  status: saleStatusEnum("status").notNull().default("completed"),
  date: timestamp("date").notNull().defaultNow(),
  region: text("region").notNull(),
});

export const insertSaleSchema = createInsertSchema(salesTable).omit({ id: true });
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof salesTable.$inferSelect;

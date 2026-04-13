import { Router } from "express";
import { db, customersTable } from "@workspace/db";
import { desc, count, sql, eq } from "drizzle-orm";
import { ListCustomersQueryParams, GetCustomerParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListCustomersQueryParams.safeParse(req.query);
    const page = parsed.success ? (parsed.data.page ?? 1) : 1;
    const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;
    const search = parsed.success ? parsed.data.search : undefined;
    const offset = (page - 1) * limit;

    const where = search
      ? sql`${customersTable.name} ILIKE ${"%" + search + "%"} OR ${customersTable.email} ILIKE ${"%" + search + "%"}`
      : undefined;

    const [rows, [totalRow]] = await Promise.all([
      db.select().from(customersTable)
        .where(where)
        .orderBy(desc(customersTable.joinedAt))
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(customersTable).where(where),
    ]);

    res.json({
      data: rows.map((r) => ({
        ...r,
        totalSpent: Number(r.totalSpent),
      })),
      total: Number(totalRow?.total ?? 0),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching customers");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const parsed = GetCustomerParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, parsed.data.id));

    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.json({ ...customer, totalSpent: Number(customer.totalSpent) });
  } catch (err) {
    req.log.error({ err }, "Error fetching customer");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

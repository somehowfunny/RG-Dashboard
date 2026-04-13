import { Router } from "express";
import { db, salesTable } from "@workspace/db";
import { desc, count, sql } from "drizzle-orm";
import { ListSalesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListSalesQueryParams.safeParse(req.query);
    const page = parsed.success ? (parsed.data.page ?? 1) : 1;
    const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;
    const status = parsed.success ? parsed.data.status : undefined;
    const offset = (page - 1) * limit;

    const where = status ? sql`${salesTable.status} = ${status}` : undefined;

    const [rows, [totalRow]] = await Promise.all([
      db.select().from(salesTable)
        .where(where)
        .orderBy(desc(salesTable.date))
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(salesTable).where(where),
    ]);

    res.json({
      data: rows.map((r) => ({
        ...r,
        amount: Number(r.amount),
      })),
      total: Number(totalRow?.total ?? 0),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching sales");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { desc, count, sql } from "drizzle-orm";
import { ListProductsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListProductsQueryParams.safeParse(req.query);
    const page = parsed.success ? (parsed.data.page ?? 1) : 1;
    const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;
    const category = parsed.success ? parsed.data.category : undefined;
    const offset = (page - 1) * limit;

    const where = category ? sql`${productsTable.category} = ${category}` : undefined;

    const [rows, [totalRow]] = await Promise.all([
      db.select().from(productsTable)
        .where(where)
        .orderBy(desc(productsTable.revenue))
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(productsTable).where(where),
    ]);

    res.json({
      data: rows.map((r) => ({
        ...r,
        price: Number(r.price),
        revenue: Number(r.revenue),
      })),
      total: Number(totalRow?.total ?? 0),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching products");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

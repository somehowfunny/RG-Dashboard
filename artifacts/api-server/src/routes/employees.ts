import { Router } from "express";
import { db, employeesTable } from "@workspace/db";
import { desc, count, sql } from "drizzle-orm";
import { ListEmployeesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListEmployeesQueryParams.safeParse(req.query);
    const page = parsed.success ? (parsed.data.page ?? 1) : 1;
    const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;
    const department = parsed.success ? parsed.data.department : undefined;
    const offset = (page - 1) * limit;

    const where = department ? sql`${employeesTable.department} = ${department}` : undefined;

    const [rows, [totalRow]] = await Promise.all([
      db.select().from(employeesTable)
        .where(where)
        .orderBy(desc(employeesTable.hiredAt))
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(employeesTable).where(where),
    ]);

    res.json({
      data: rows.map((r) => ({
        ...r,
        salary: Number(r.salary),
      })),
      total: Number(totalRow?.total ?? 0),
      page,
      limit,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching employees");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

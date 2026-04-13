import { Router } from "express";
import { db } from "@workspace/db";
import {
  rgPlayers,
  rgEvents,
  rgAlerts,
  rgCases,
  rgReports,
} from "@workspace/db";
import { eq, desc, sql, like, or, and, inArray } from "drizzle-orm";
import {
  ListRgPlayersQueryParams,
  GetRgPlayerParams,
  GetRgPlayerTimelineQueryParams,
  ListRgAlertsQueryParams,
  AcknowledgeRgAlertBody,
  ListRgCasesQueryParams,
  SubmitRgReportBody,
} from "@workspace/api-zod";

const router = Router();

function toRiskTier(score: number): string {
  if (score <= 20) return "normal";
  if (score <= 40) return "watch";
  if (score <= 60) return "at_risk";
  if (score <= 80) return "high_risk";
  return "critical";
}

function formatPlayer(p: typeof rgPlayers.$inferSelect) {
  const score = Number(p.riskScore);
  const drivers = p.topDrivers ? p.topDrivers.split("|").filter(Boolean) : [];
  return {
    id: p.id,
    loyaltyCardId: p.loyaltyCardId,
    name: p.name,
    age: p.age,
    riskScore: score,
    riskTier: p.riskTier,
    monitoringLevel: p.monitoringLevel,
    visitsThisMonth: p.visitsThisMonth,
    avgSessionHours: Number(p.avgSessionHours),
    lastSeen: p.lastSeen.toISOString(),
    flaggedAt: p.flaggedAt ? p.flaggedAt.toISOString() : null,
    scoreComponents: {
      behavioral: Number(p.behavioralScore),
      financial: Number(p.financialScore),
      social: Number(p.socialScore),
      external: Number(p.externalScore),
      aiAnomaly: Number(p.aiAnomalyScore),
      humanInput: Number(p.humanInputScore),
      stability: Number(p.stabilityScore),
    },
    topDrivers: drivers,
  };
}

function formatAlert(a: typeof rgAlerts.$inferSelect, player: typeof rgPlayers.$inferSelect) {
  return {
    id: a.id,
    playerId: a.playerId,
    playerName: player.name,
    loyaltyCardId: player.loyaltyCardId,
    riskTier: a.riskTier,
    riskScore: Number(a.riskScore),
    message: a.message,
    drivers: a.drivers ? a.drivers.split("|").filter(Boolean) : [],
    status: a.status,
    acknowledgedBy: a.acknowledgedBy ?? null,
    createdAt: a.createdAt.toISOString(),
    acknowledgedAt: a.acknowledgedAt ? a.acknowledgedAt.toISOString() : null,
  };
}

function formatCase(c: typeof rgCases.$inferSelect, player: typeof rgPlayers.$inferSelect) {
  return {
    id: c.id,
    playerId: c.playerId,
    playerName: player.name,
    loyaltyCardId: player.loyaltyCardId,
    riskTier: c.riskTier,
    riskScore: Number(c.riskScore),
    status: c.status,
    interventionType: c.interventionType,
    assignedTo: c.assignedTo ?? null,
    notes: c.notes ?? null,
    openedAt: c.openedAt.toISOString(),
    resolvedAt: c.resolvedAt ? c.resolvedAt.toISOString() : null,
  };
}

router.get("/summary", async (_req, res) => {
  const players = await db.select().from(rgPlayers);
  const totalMonitored = players.length;
  const criticalCount = players.filter((p) => p.riskTier === "critical").length;
  const highRiskCount = players.filter((p) => p.riskTier === "high_risk").length;
  const atRiskCount = players.filter((p) => p.riskTier === "at_risk").length;
  const watchCount = players.filter((p) => p.riskTier === "watch").length;
  const normalCount = players.filter((p) => p.riskTier === "normal").length;

  const avgRiskScore = totalMonitored > 0
    ? players.reduce((sum, p) => sum + Number(p.riskScore), 0) / totalMonitored
    : 0;

  const activeAlerts = await db.select({ count: sql<number>`count(*)` })
    .from(rgAlerts)
    .where(eq(rgAlerts.status, "active"));

  const openCases = await db.select({ count: sql<number>`count(*)` })
    .from(rgCases)
    .where(or(eq(rgCases.status, "open"), eq(rgCases.status, "in_progress")));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const reportsToday = await db.select({ count: sql<number>`count(*)` })
    .from(rgReports)
    .where(sql`${rgReports.createdAt} >= ${today}`);

  res.json({
    totalMonitored,
    criticalCount,
    highRiskCount,
    atRiskCount,
    watchCount,
    normalCount,
    activeAlerts: Number(activeAlerts[0]?.count ?? 0),
    openCases: Number(openCases[0]?.count ?? 0),
    reportsToday: Number(reportsToday[0]?.count ?? 0),
    avgRiskScore: Math.round(avgRiskScore * 10) / 10,
    criticalChange: 2,
    alertsChange: 3,
  });
});

router.get("/players", async (req, res) => {
  const parsed = ListRgPlayersQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const tier = (params as any).tier as string | undefined;
  const search = (params as any).search as string | undefined;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (tier && tier !== "all") {
    conditions.push(eq(rgPlayers.riskTier, tier as any));
  }
  if (search) {
    conditions.push(
      or(
        like(rgPlayers.name, `%${search}%`),
        like(rgPlayers.loyaltyCardId, `%${search}%`)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countRows] = await Promise.all([
    db.select().from(rgPlayers)
      .where(whereClause)
      .orderBy(desc(rgPlayers.riskScore))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(rgPlayers).where(whereClause),
  ]);

  res.json({
    data: rows.map(formatPlayer),
    total: Number(countRows[0]?.count ?? 0),
    page,
    limit,
  });
});

router.get("/players/:id", async (req, res) => {
  const parsed = GetRgPlayerParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });

  const player = await db.select().from(rgPlayers).where(eq(rgPlayers.id, parsed.data.id)).limit(1);
  if (!player[0]) return res.status(404).json({ error: "Player not found" });

  const [reportsRows, caseRows, historyRows] = await Promise.all([
    db.select().from(rgReports).where(eq(rgReports.playerId, parsed.data.id)).orderBy(desc(rgReports.createdAt)).limit(5),
    db.select().from(rgCases)
      .where(and(eq(rgCases.playerId, parsed.data.id), or(eq(rgCases.status, "open"), eq(rgCases.status, "in_progress"))))
      .orderBy(desc(rgCases.openedAt))
      .limit(1),
    db.select().from(rgEvents)
      .where(and(eq(rgEvents.playerId, parsed.data.id), eq(rgEvents.eventType, "score_change")))
      .orderBy(desc(rgEvents.timestamp))
      .limit(30),
  ]);

  const base = formatPlayer(player[0]);
  const riskHistory = historyRows.reverse().map((e) => ({
    date: e.timestamp.toISOString().split("T")[0],
    score: Number(e.scoreDelta ?? 0),
  }));

  const formattedReports = reportsRows.map((r) => ({
    id: r.id,
    playerId: r.playerId,
    staffName: r.staffName,
    category: r.category,
    severity: r.severity,
    confidence: r.confidence,
    notes: r.notes,
    scoreDelta: Number(r.scoreDelta),
    createdAt: r.createdAt.toISOString(),
  }));

  const activeCase = caseRows[0]
    ? formatCase(caseRows[0], player[0])
    : null;

  res.json({
    ...base,
    recentReports: formattedReports,
    activeCase,
    riskHistory,
  });
});

router.get("/players/:id/timeline", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = GetRgPlayerTimelineQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 30) : 30;

  const events = await db.select().from(rgEvents)
    .where(eq(rgEvents.playerId, id))
    .orderBy(desc(rgEvents.timestamp))
    .limit(limit);

  res.json(events.map((e) => ({
    id: e.id,
    playerId: e.playerId,
    eventType: e.eventType,
    category: e.category ?? null,
    description: e.description,
    severity: e.severity ?? null,
    scoreDelta: e.scoreDelta !== null ? Number(e.scoreDelta) : null,
    timestamp: e.timestamp.toISOString(),
  })));
});

router.get("/alerts", async (req, res) => {
  const parsed = ListRgAlertsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const status = (params as any).status as string | undefined;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (status && status !== "all") {
    conditions.push(eq(rgAlerts.status, status as any));
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [alertRows, countRows] = await Promise.all([
    db.select().from(rgAlerts)
      .where(whereClause)
      .orderBy(desc(rgAlerts.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(rgAlerts).where(whereClause),
  ]);

  const playerIds = [...new Set(alertRows.map((a) => a.playerId))];
  const players = playerIds.length > 0
    ? await db.select().from(rgPlayers).where(inArray(rgPlayers.id, playerIds))
    : [];
  const playerMap = new Map(players.map((p) => [p.id, p]));

  res.json({
    data: alertRows.map((a) => formatAlert(a, playerMap.get(a.playerId)!)),
    total: Number(countRows[0]?.count ?? 0),
    page,
    limit,
  });
});

router.post("/alerts/:id/acknowledge", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = AcknowledgeRgAlertBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error });

  const updated = await db.update(rgAlerts)
    .set({
      status: "acknowledged",
      acknowledgedBy: parsed.data.staffName,
      acknowledgedNotes: parsed.data.notes ?? null,
      acknowledgedAt: new Date(),
    })
    .where(eq(rgAlerts.id, id))
    .returning();

  if (!updated[0]) return res.status(404).json({ error: "Alert not found" });
  const player = await db.select().from(rgPlayers).where(eq(rgPlayers.id, updated[0].playerId)).limit(1);
  res.json(formatAlert(updated[0], player[0]!));
});

router.get("/cases", async (req, res) => {
  const parsed = ListRgCasesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const status = (params as any).status as string | undefined;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (status && status !== "all") {
    conditions.push(eq(rgCases.status, status as any));
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [caseRows, countRows] = await Promise.all([
    db.select().from(rgCases)
      .where(whereClause)
      .orderBy(desc(rgCases.openedAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(rgCases).where(whereClause),
  ]);

  const playerIds = [...new Set(caseRows.map((c) => c.playerId))];
  const players = playerIds.length > 0
    ? await db.select().from(rgPlayers).where(inArray(rgPlayers.id, playerIds))
    : [];
  const playerMap = new Map(players.map((p) => [p.id, p]));

  res.json({
    data: caseRows.map((c) => formatCase(c, playerMap.get(c.playerId)!)),
    total: Number(countRows[0]?.count ?? 0),
    page,
    limit,
  });
});

router.post("/reports", async (req, res) => {
  const parsed = SubmitRgReportBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error });

  const { playerId, staffName, category, severity, confidence, notes } = parsed.data;

  const scoreDelta = severity * confidence * 2;

  const [report] = await db.insert(rgReports).values({
    playerId,
    staffName,
    category,
    severity,
    confidence,
    notes,
    scoreDelta: String(scoreDelta),
  }).returning();

  await db.insert(rgEvents).values({
    playerId,
    eventType: "staff_report",
    category,
    description: `Staff report: ${category.replace(/_/g, " ")} — ${notes.substring(0, 80)}`,
    severity,
    scoreDelta: String(scoreDelta),
    timestamp: new Date(),
  });

  const [player] = await db.select().from(rgPlayers).where(eq(rgPlayers.id, playerId)).limit(1);
  if (player) {
    const newScore = Math.min(100, Number(player.riskScore) + scoreDelta);
    const newTier = toRiskTier(newScore) as any;
    await db.update(rgPlayers).set({
      riskScore: String(newScore),
      riskTier: newTier,
      humanInputScore: String(Math.min(40, Number(player.humanInputScore) + scoreDelta)),
    }).where(eq(rgPlayers.id, playerId));

    if (newScore >= 61) {
      await db.insert(rgAlerts).values({
        playerId,
        riskTier: newTier,
        riskScore: String(newScore),
        message: `Risk score elevated to ${newTier.replace(/_/g, " ").toUpperCase()} after staff report`,
        drivers: `${category.replace(/_/g, " ")}|Staff report severity ${severity}`,
        status: "active",
      });
    }
  }

  res.status(201).json({
    id: report.id,
    playerId: report.playerId,
    staffName: report.staffName,
    category: report.category,
    severity: report.severity,
    confidence: report.confidence,
    notes: report.notes,
    scoreDelta: Number(report.scoreDelta),
    createdAt: report.createdAt.toISOString(),
  });
});

router.get("/risk-distribution", async (_req, res) => {
  const players = await db.select().from(rgPlayers);
  const total = players.length || 1;
  const tiers = ["normal", "watch", "at_risk", "high_risk", "critical"] as const;
  const counts = tiers.map((tier) => {
    const count = players.filter((p) => p.riskTier === tier).length;
    return {
      tier,
      count,
      percentage: Math.round((count / total) * 100 * 10) / 10,
    };
  });
  res.json(counts);
});

router.get("/risk-trend", async (_req, res) => {
  const days = 30;
  const result = [];
  const players = await db.select().from(rgPlayers);

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    const variance = (Math.sin(i * 0.3) + Math.random() * 0.3) * 5;
    const avgScore = players.reduce((sum, p) => sum + Number(p.riskScore), 0) / (players.length || 1);
    const dayAvg = Math.max(10, Math.min(90, avgScore + variance - 5));

    result.push({
      date: dateStr,
      avgScore: Math.round(dayAvg * 10) / 10,
      criticalCount: players.filter((p) => p.riskTier === "critical").length,
      highRiskCount: players.filter((p) => p.riskTier === "high_risk").length,
    });
  }
  res.json(result);
});

export default router;

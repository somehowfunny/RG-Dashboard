import { useGetRgPlayer, useGetRgPlayerTimeline } from "@workspace/api-client-react";
import { getGetRgPlayerQueryKey, getGetRgPlayerTimelineQueryKey } from "@workspace/api-client-react";
import { RiskBadge, RiskScore } from "@/components/risk-badge";
import { Link, useParams } from "wouter";
import { ChevronLeft, Clock, AlertTriangle, FileText, Briefcase } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";

const EVENT_ICONS: Record<string, string> = {
  session_start: "▶",
  session_end: "■",
  bet_placed: "◆",
  staff_report: "⚠",
  alert_triggered: "🔔",
  intervention: "🤝",
  external_alert: "📋",
  score_change: "📊",
};

const EVENT_COLORS: Record<string, string> = {
  session_start: "text-blue-400",
  session_end: "text-blue-300",
  bet_placed: "text-muted-foreground",
  staff_report: "text-orange-400",
  alert_triggered: "text-red-400",
  intervention: "text-green-400",
  external_alert: "text-purple-400",
  score_change: "text-cyan-400",
};

export default function PlayerProfile() {
  const { id } = useParams<{ id: string }>();
  const numId = Number(id);

  const { data: player, isLoading } = useGetRgPlayer(numId, {
    query: { enabled: !!numId, queryKey: getGetRgPlayerQueryKey(numId) },
  });

  const { data: timeline } = useGetRgPlayerTimeline(numId, { limit: 20 }, {
    query: { enabled: !!numId, queryKey: getGetRgPlayerTimelineQueryKey(numId, { limit: 20 }) },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-5xl mx-auto space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-card border border-card-border rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Player not found.{" "}
        <Link href="/players" className="text-primary hover:underline">Back to players</Link>
      </div>
    );
  }

  const radarData = [
    { subject: "Behavioral", value: Math.min(100, player.scoreComponents.behavioral * 2) },
    { subject: "Financial", value: Math.min(100, player.scoreComponents.financial * 2) },
    { subject: "Social", value: Math.min(100, player.scoreComponents.social * 2) },
    { subject: "External", value: Math.min(100, player.scoreComponents.external * 2) },
    { subject: "AI Anomaly", value: Math.min(100, player.scoreComponents.aiAnomaly * 2) },
    { subject: "Human Input", value: Math.min(100, player.scoreComponents.humanInput * 2) },
  ];

  const historyData = (player.riskHistory ?? []).slice(-14).map((h) => ({
    date: (() => { try { return format(new Date(h.date), "MMM d"); } catch { return h.date; } })(),
    score: h.score,
  }));

  const tierColor = {
    critical: "#ef4444",
    high_risk: "#f97316",
    at_risk: "#eab308",
    watch: "#3b82f6",
    normal: "#22c55e",
  }[player.riskTier] ?? "#888";

  return (
    <div className="p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Back */}
        <Link href="/players" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to Players
        </Link>

        {/* Header card */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground">{player.name}</h1>
                <RiskBadge tier={player.riskTier} size="md" />
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="font-mono">{player.loyaltyCardId}</span>
                <span>Age {player.age}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDistanceToNow(new Date(player.lastSeen), { addSuffix: true })}
                </span>
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="text-xs px-2 py-1 rounded-md bg-muted border border-border capitalize">
                  Monitoring: {player.monitoringLevel}
                </span>
                <span className="text-xs px-2 py-1 rounded-md bg-muted border border-border">
                  {player.visitsThisMonth} visits this month
                </span>
                <span className="text-xs px-2 py-1 rounded-md bg-muted border border-border">
                  Avg {player.avgSessionHours.toFixed(1)}h/session
                </span>
                {player.flaggedAt && (
                  <span className="text-xs px-2 py-1 rounded-md bg-orange-500/10 border border-orange-500/25 text-orange-400">
                    Flagged {formatDistanceToNow(new Date(player.flaggedAt), { addSuffix: true })}
                  </span>
                )}
              </div>
            </div>
            <div className="text-center shrink-0">
              <div style={{ color: tierColor }} className="text-5xl font-bold font-mono tabular-nums">
                {Math.round(player.riskScore)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">Risk Score</div>
            </div>
          </div>

          {/* Top drivers */}
          {player.topDrivers.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Top Risk Drivers</div>
              <div className="flex flex-wrap gap-2">
                {player.topDrivers.map((d, i) => (
                  <span key={i} className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md bg-red-500/8 border border-red-500/20 text-red-300">
                    <AlertTriangle className="w-3 h-3" />
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active case */}
        {player.activeCase && (
          <div className="bg-yellow-500/5 border border-yellow-500/25 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium text-yellow-400">Active Case</span>
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${player.activeCase.status === "in_progress" ? "bg-blue-500/15 text-blue-400" : "bg-yellow-500/15 text-yellow-400"}`}>
                {player.activeCase.status === "in_progress" ? "In Progress" : "Open"}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="capitalize">{player.activeCase.interventionType.replace(/_/g, " ")}</span>
              {player.activeCase.assignedTo && <span> — {player.activeCase.assignedTo}</span>}
            </div>
            {player.activeCase.notes && (
              <div className="mt-2 text-xs text-muted-foreground/80">{player.activeCase.notes}</div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Score components */}
          <div className="lg:col-span-2 bg-card border border-card-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Score Breakdown</h3>
            <div className="space-y-3">
              {[
                { label: "Behavioral", value: player.scoreComponents.behavioral, color: "#ef4444" },
                { label: "Financial", value: player.scoreComponents.financial, color: "#f97316" },
                { label: "Social", value: player.scoreComponents.social, color: "#eab308" },
                { label: "External", value: player.scoreComponents.external, color: "#a855f7" },
                { label: "AI Anomaly", value: player.scoreComponents.aiAnomaly, color: "#06b6d4" },
                { label: "Human Input", value: player.scoreComponents.humanInput, color: "#ec4899" },
                { label: "Stability (−)", value: Math.abs(player.scoreComponents.stability), color: "#22c55e" },
              ].map((c) => (
                <div key={c.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="font-mono font-medium text-foreground">{c.value.toFixed(1)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, (c.value / 50) * 100)}%`, background: c.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Radar chart */}
          <div className="lg:col-span-3 bg-card border border-card-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-2">Risk Profile Radar</h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(215 15% 55%)" }} />
                <Radar name="Risk" dataKey="value" stroke={tierColor} fill={tierColor} fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk history */}
        {historyData.length > 1 && (
          <div className="bg-card border border-card-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Risk Score History</h3>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={historyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="playerScoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={tierColor} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={tierColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(215 15% 55%)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(215 15% 55%)" }} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "hsl(220 18% 11%)", border: "1px solid hsl(220 15% 20%)", borderRadius: 6, fontSize: 12 }} />
                <Area type="monotone" dataKey="score" stroke={tierColor} fill="url(#playerScoreGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Staff reports */}
          <div className="bg-card border border-card-border rounded-lg overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-medium text-foreground">Recent Staff Reports</h3>
            </div>
            <div className="divide-y divide-border">
              {(player.recentReports ?? []).length === 0 ? (
                <div className="px-4 py-6 text-sm text-muted-foreground text-center">No reports filed</div>
              ) : (
                (player.recentReports ?? []).map((r) => (
                  <div key={r.id} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-foreground capitalize">{r.category.replace(/_/g, " ")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">Severity {r.severity}/5</span>
                        <span className="text-[10px] text-orange-400">+{r.scoreDelta} pts</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">{r.notes}</div>
                    <div className="text-[10px] text-muted-foreground/60 mt-1">
                      {r.staffName} · {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Event timeline */}
          <div className="bg-card border border-card-border rounded-lg overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-medium text-foreground">Event Timeline</h3>
            </div>
            <div className="divide-y divide-border max-h-72 overflow-y-auto">
              {(timeline ?? []).length === 0 ? (
                <div className="px-4 py-6 text-sm text-muted-foreground text-center">No events recorded</div>
              ) : (
                (timeline ?? []).map((event) => (
                  <div key={event.id} className="flex items-start gap-3 px-4 py-2.5">
                    <span className={`text-sm ${EVENT_COLORS[event.eventType] ?? "text-muted-foreground"} shrink-0 w-5 text-center`}>
                      {EVENT_ICONS[event.eventType] ?? "·"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-foreground capitalize">
                        {event.eventType.replace(/_/g, " ")}
                        {event.scoreDelta !== null && event.scoreDelta !== 0 && (
                          <span className={`ml-2 ${event.scoreDelta > 0 ? "text-red-400" : "text-green-400"}`}>
                            {event.scoreDelta > 0 ? "+" : ""}{event.scoreDelta.toFixed(0)} pts
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">{event.description}</div>
                    </div>
                    <div className="text-[10px] text-muted-foreground/60 shrink-0">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

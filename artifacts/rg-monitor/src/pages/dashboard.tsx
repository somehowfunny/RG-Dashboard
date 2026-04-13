import { useGetRgSummary, useGetRgRiskDistribution, useGetRgRiskTrend, useListRgAlerts, useListRgCases } from "@workspace/api-client-react";
import { RiskBadge } from "@/components/risk-badge";
import { Link } from "wouter";
import {
  AlertTriangle,
  Users,
  Bell,
  Briefcase,
  FileText,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { format } from "date-fns";

const TIER_COLORS: Record<string, string> = {
  normal: "#22c55e",
  watch: "#3b82f6",
  at_risk: "#eab308",
  high_risk: "#f97316",
  critical: "#ef4444",
};

export default function Dashboard() {
  const { data: summary } = useGetRgSummary();
  const { data: distribution } = useGetRgRiskDistribution();
  const { data: trend } = useGetRgRiskTrend();
  const { data: alerts } = useListRgAlerts({ status: "active", page: 1, limit: 5 });
  const { data: cases } = useListRgCases({ status: "open", page: 1, limit: 4 });

  const trendData = (trend ?? []).map((p) => ({
    date: (() => { try { return format(new Date(p.date), "MMM d"); } catch { return p.date; } })(),
    avgScore: p.avgScore,
    critical: p.criticalCount,
    highRisk: p.highRiskCount,
  }));

  const distData = (distribution ?? []).filter((d) => d.count > 0).map((d) => ({
    name: d.tier.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
    value: d.count,
    color: TIER_COLORS[d.tier] ?? "#888",
  }));

  const kpis = [
    {
      label: "Total Monitored",
      value: summary?.totalMonitored ?? 0,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Critical Risk",
      value: summary?.criticalCount ?? 0,
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-500/10",
      change: summary?.criticalChange,
      alert: (summary?.criticalCount ?? 0) > 0,
    },
    {
      label: "Active Alerts",
      value: summary?.activeAlerts ?? 0,
      icon: Bell,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      change: summary?.alertsChange,
    },
    {
      label: "Open Cases",
      value: summary?.openCases ?? 0,
      icon: Briefcase,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      label: "Reports Today",
      value: summary?.reportsToday ?? 0,
      icon: FileText,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      label: "Avg Risk Score",
      value: summary?.avgRiskScore?.toFixed(1) ?? "0.0",
      icon: TrendingUp,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Operations Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Live responsible gambling monitoring overview</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`bg-card border rounded-lg p-4 ${kpi.alert ? "border-red-500/40 bg-red-500/5" : "border-card-border"}`}
          >
            <div className={`inline-flex items-center justify-center w-8 h-8 rounded-md ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold tabular-nums ${kpi.alert ? "text-red-400" : "text-foreground"}`}>
                {kpi.value}
              </span>
              {kpi.change !== undefined && kpi.change > 0 && (
                <span className="text-xs text-red-400 flex items-center">
                  <ArrowUpRight className="w-3 h-3" />+{kpi.change}
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Risk distribution summary */}
      {summary && (
        <div className="bg-card border border-card-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Risk Tier Distribution</h3>
          <div className="grid grid-cols-5 gap-2">
            {[
              { tier: "critical", label: "Critical", count: summary.criticalCount, color: "bg-red-500", border: "border-red-500/30", text: "text-red-400" },
              { tier: "high_risk", label: "High Risk", count: summary.highRiskCount, color: "bg-orange-500", border: "border-orange-500/30", text: "text-orange-400" },
              { tier: "at_risk", label: "At Risk", count: summary.atRiskCount, color: "bg-yellow-400", border: "border-yellow-500/30", text: "text-yellow-400" },
              { tier: "watch", label: "Watch", count: summary.watchCount, color: "bg-blue-500", border: "border-blue-500/30", text: "text-blue-400" },
              { tier: "normal", label: "Normal", count: summary.normalCount, color: "bg-green-500", border: "border-green-500/30", text: "text-green-400" },
            ].map((item) => (
              <Link key={item.tier} href={`/players?tier=${item.tier}`}>
                <div className={`border ${item.border} rounded-lg p-3 text-center hover:bg-muted/40 transition-colors cursor-pointer`}>
                  <div className={`text-2xl font-bold ${item.text}`}>{item.count}</div>
                  <div className="flex items-center justify-center gap-1.5 mt-1">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-[11px] text-muted-foreground">{item.label}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Risk Trend */}
        <div className="lg:col-span-2 bg-card border border-card-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-4">Average Risk Score — 30 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(215 15% 55%)" }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(215 15% 55%)" }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: "hsl(220 18% 11%)", border: "1px solid hsl(220 15% 20%)", borderRadius: 6, fontSize: 12 }}
                labelStyle={{ color: "hsl(210 20% 92%)" }}
                itemStyle={{ color: "#ef4444" }}
              />
              <Area type="monotone" dataKey="avgScore" stroke="#ef4444" fill="url(#scoreGrad)" strokeWidth={2} dot={false} name="Avg Score" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-card border border-card-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-2">Distribution by Tier</h3>
          {distData.length > 0 ? (
            <ResponsiveContainer width="100%" height={215}>
              <PieChart>
                <Pie data={distData} dataKey="value" cx="50%" cy="45%" innerRadius={50} outerRadius={75} paddingAngle={2} stroke="none">
                  {distData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value: string) => <span style={{ fontSize: 11, color: "hsl(215 15% 55%)" }}>{value}</span>}
                  iconSize={8}
                  iconType="circle"
                />
                <Tooltip
                  contentStyle={{ background: "hsl(220 18% 11%)", border: "1px solid hsl(220 15% 20%)", borderRadius: 6, fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[215px] flex items-center justify-center text-sm text-muted-foreground">No data</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Alerts */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">Active Alerts</h3>
            <Link href="/alerts" className="text-xs text-muted-foreground hover:text-primary transition-colors">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {(alerts?.data ?? []).length === 0 ? (
              <div className="px-4 py-6 text-sm text-muted-foreground text-center">No active alerts</div>
            ) : (
              (alerts?.data ?? []).map((alert) => (
                <div key={alert.id} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/20 transition-colors">
                  <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${alert.riskTier === "critical" ? "text-red-400" : "text-orange-400"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">{alert.playerName}</span>
                      <RiskBadge tier={alert.riskTier} size="xs" />
                    </div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">{alert.message}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Open Cases */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">Open Cases</h3>
            <Link href="/cases" className="text-xs text-muted-foreground hover:text-primary transition-colors">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {(cases?.data ?? []).length === 0 ? (
              <div className="px-4 py-6 text-sm text-muted-foreground text-center">No open cases</div>
            ) : (
              (cases?.data ?? []).map((c) => (
                <div key={c.id} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/20 transition-colors">
                  <Briefcase className="w-4 h-4 mt-0.5 text-yellow-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">{c.playerName}</span>
                      <RiskBadge tier={c.riskTier} size="xs" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {c.interventionType.replace(/_/g, " ")} — {c.assignedTo ?? "Unassigned"}
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${c.status === "in_progress" ? "bg-blue-500/15 text-blue-400" : "bg-yellow-500/15 text-yellow-400"}`}>
                    {c.status === "in_progress" ? "In Progress" : "Open"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

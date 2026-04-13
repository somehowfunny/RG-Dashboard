import { cn } from "@/lib/utils";

type RiskTier = "normal" | "watch" | "at_risk" | "high_risk" | "critical";

const tierConfig: Record<RiskTier, { label: string; color: string; bg: string; border: string; dot: string }> = {
  normal: { label: "Normal", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/25", dot: "bg-green-500" },
  watch: { label: "Watch", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/25", dot: "bg-blue-500" },
  at_risk: { label: "At Risk", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/25", dot: "bg-yellow-400" },
  high_risk: { label: "High Risk", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/25", dot: "bg-orange-500" },
  critical: { label: "Critical", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/25", dot: "bg-red-500" },
};

export function RiskBadge({ tier, size = "sm" }: { tier: string; size?: "xs" | "sm" | "md" }) {
  const cfg = tierConfig[tier as RiskTier] ?? tierConfig.normal;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium border rounded-full",
        cfg.color, cfg.bg, cfg.border,
        size === "xs" ? "text-[10px] px-1.5 py-0.5" :
        size === "sm" ? "text-xs px-2 py-0.5" :
        "text-sm px-2.5 py-1"
      )}
    >
      <span className={cn("rounded-full shrink-0", cfg.dot, size === "xs" ? "w-1.5 h-1.5" : "w-2 h-2", tier === "critical" && "animate-pulse")} />
      {cfg.label}
    </span>
  );
}

export function RiskScore({ score, size = "sm" }: { score: number; size?: "sm" | "md" | "lg" }) {
  const tier = score <= 20 ? "normal" : score <= 40 ? "watch" : score <= 60 ? "at_risk" : score <= 80 ? "high_risk" : "critical";
  const cfg = tierConfig[tier as RiskTier];
  return (
    <span className={cn("font-mono font-bold tabular-nums", cfg.color,
      size === "sm" ? "text-sm" : size === "md" ? "text-xl" : "text-4xl"
    )}>
      {Math.round(score)}
    </span>
  );
}

export function RiskBar({ score }: { score: number }) {
  const tier = score <= 20 ? "normal" : score <= 40 ? "watch" : score <= 60 ? "at_risk" : score <= 80 ? "high_risk" : "critical";
  const colors: Record<string, string> = {
    normal: "bg-green-500",
    watch: "bg-blue-500",
    at_risk: "bg-yellow-400",
    high_risk: "bg-orange-500",
    critical: "bg-red-500",
  };
  return (
    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
      <div
        className={cn("h-full rounded-full transition-all duration-500", colors[tier])}
        style={{ width: `${Math.min(100, score)}%` }}
      />
    </div>
  );
}

export function getTierColor(tier: string): string {
  return tierConfig[tier as RiskTier]?.color ?? "text-muted-foreground";
}

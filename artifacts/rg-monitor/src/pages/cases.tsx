import { useState } from "react";
import { useListRgCases } from "@workspace/api-client-react";
import { RiskBadge, RiskScore } from "@/components/risk-badge";
import { Link } from "wouter";
import { Briefcase, ChevronRight, Clock, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "escalated", label: "Escalated" },
  { value: "resolved", label: "Resolved" },
];

const INTERVENTION_LABELS: Record<string, string> = {
  monitoring: "Silent Monitoring",
  conversation: "RG Conversation",
  limits_offered: "Limits Offered",
  cooling_off: "Cooling-Off Period",
  exclusion: "Exclusion",
};

const STATUS_STYLES: Record<string, string> = {
  open: "bg-yellow-500/15 text-yellow-400 border-yellow-500/25",
  in_progress: "bg-blue-500/15 text-blue-400 border-blue-500/25",
  escalated: "bg-red-500/15 text-red-400 border-red-500/25",
  resolved: "bg-green-500/15 text-green-400 border-green-500/25",
};

export default function Cases() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListRgCases({
    page,
    limit: 20,
    ...(status !== "all" ? { status } : {}),
  });

  const cases = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Case Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{total} total cases</p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`h-8 px-3 text-xs font-medium rounded-md border transition-colors ${
              status === tab.value
                ? "bg-primary/15 border-primary/30 text-primary"
                : "bg-card border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cases grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 bg-card border border-card-border rounded-lg animate-pulse" />
          ))
        ) : cases.length === 0 ? (
          <div className="md:col-span-2 bg-card border border-card-border rounded-lg p-10 text-center">
            <CheckCircle className="w-10 h-10 text-green-500/40 mx-auto mb-3" />
            <div className="text-sm text-muted-foreground">No cases found</div>
          </div>
        ) : (
          cases.map((c) => (
            <div key={c.id} className="bg-card border border-card-border rounded-lg p-4 hover:border-border/80 transition-colors">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <Link href={`/players/${c.playerId}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                    {c.playerName}
                  </Link>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">{c.loyaltyCardId}</div>
                </div>
                <span className={`text-[10px] font-medium px-2 py-1 rounded-md border ${STATUS_STYLES[c.status] ?? ""}`}>
                  {c.status === "in_progress" ? "In Progress" : c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-3">
                <RiskScore score={c.riskScore} size="sm" />
                <RiskBadge tier={c.riskTier} size="xs" />
              </div>

              <div className="bg-muted/40 rounded-md px-3 py-2 mb-3">
                <div className="text-xs font-medium text-foreground">
                  {INTERVENTION_LABELS[c.interventionType] ?? c.interventionType}
                </div>
                {c.assignedTo && (
                  <div className="text-xs text-muted-foreground mt-0.5">{c.assignedTo}</div>
                )}
              </div>

              {c.notes && (
                <div className="text-xs text-muted-foreground line-clamp-2 mb-3">{c.notes}</div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>Opened {formatDistanceToNow(new Date(c.openedAt), { addSuffix: true })}</span>
                </div>
                {c.resolvedAt && (
                  <div className="text-[11px] text-green-400">
                    Resolved {formatDistanceToNow(new Date(c.resolvedAt), { addSuffix: true })}
                  </div>
                )}
                <Link href={`/players/${c.playerId}`}>
                  <button className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
                    <Briefcase className="w-3 h-3" /> Profile <ChevronRight className="w-3 h-3" />
                  </button>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {total > 20 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="h-7 px-3 text-xs border border-border rounded-md bg-card hover:bg-muted disabled:opacity-40">
              Previous
            </button>
            <button disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)} className="h-7 px-3 text-xs border border-border rounded-md bg-card hover:bg-muted disabled:opacity-40">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

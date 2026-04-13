import { useState } from "react";
import { useListRgAlerts, useAcknowledgeRgAlert, getListRgAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { RiskBadge } from "@/components/risk-badge";
import { Link } from "wouter";
import { AlertTriangle, CheckCircle, Clock, ChevronRight, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "acknowledged", label: "Acknowledged" },
  { value: "resolved", label: "Resolved" },
];

export default function Alerts() {
  const [status, setStatus] = useState("active");
  const [ackDialog, setAckDialog] = useState<{ alertId: number; playerName: string } | null>(null);
  const [staffName, setStaffName] = useState("");
  const [ackNotes, setAckNotes] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading } = useListRgAlerts({
    page: 1,
    limit: 50,
    ...(status !== "all" ? { status } : {}),
  });

  const acknowledge = useAcknowledgeRgAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRgAlertsQueryKey() });
        setAckDialog(null);
        setStaffName("");
        setAckNotes("");
      },
    },
  });

  const alerts = data?.data ?? [];

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Alert Center</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {data?.total ?? 0} alerts — {alerts.filter((a) => a.status === "active").length} active
        </p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatus(tab.value)}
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

      {/* Alerts list */}
      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-card border border-card-border rounded-lg animate-pulse" />
          ))
        ) : alerts.length === 0 ? (
          <div className="bg-card border border-card-border rounded-lg p-10 text-center">
            <CheckCircle className="w-10 h-10 text-green-500/40 mx-auto mb-3" />
            <div className="text-sm text-muted-foreground">No alerts in this category</div>
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-card border rounded-lg p-4 transition-colors ${
                alert.status === "active"
                  ? alert.riskTier === "critical"
                    ? "border-red-500/40 bg-red-500/3"
                    : "border-orange-500/30 bg-orange-500/3"
                  : "border-card-border"
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    alert.riskTier === "critical" ? "text-red-400" :
                    alert.riskTier === "high_risk" ? "text-orange-400" :
                    "text-yellow-400"
                  } ${alert.status === "active" && alert.riskTier === "critical" ? "animate-pulse" : ""}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/players/${alert.playerId}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                      {alert.playerName}
                    </Link>
                    <span className="text-xs text-muted-foreground font-mono">{alert.loyaltyCardId}</span>
                    <RiskBadge tier={alert.riskTier} size="xs" />
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      alert.status === "active" ? "bg-red-500/15 text-red-400" :
                      alert.status === "acknowledged" ? "bg-blue-500/15 text-blue-400" :
                      "bg-green-500/15 text-green-400"
                    }`}>
                      {alert.status}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{alert.message}</div>
                  {alert.drivers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {alert.drivers.map((d, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground">
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                    </span>
                    {alert.acknowledgedBy && (
                      <span>Acknowledged by {alert.acknowledgedBy}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/players/${alert.playerId}`}>
                    <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                      Profile <ChevronRight className="w-3 h-3" />
                    </button>
                  </Link>
                  {alert.status === "active" && (
                    <button
                      onClick={() => setAckDialog({ alertId: alert.id, playerName: alert.playerName })}
                      className="h-7 px-3 text-xs font-medium rounded-md bg-primary/15 border border-primary/30 text-primary hover:bg-primary/20 transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Acknowledge dialog */}
      {ackDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-card-border rounded-xl shadow-2xl w-full max-w-md p-6 mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground">Acknowledge Alert</h2>
              <button onClick={() => setAckDialog(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Acknowledging alert for <strong className="text-foreground">{ackDialog.playerName}</strong>. Please enter your name to confirm.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Staff Name *</label>
                <input
                  type="text"
                  placeholder="Your name or badge ID"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Notes (optional)</label>
                <textarea
                  placeholder="Action taken or observations..."
                  value={ackNotes}
                  onChange={(e) => setAckNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setAckDialog(null)}
                className="flex-1 h-9 text-sm rounded-md border border-border hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={!staffName.trim() || acknowledge.isPending}
                onClick={() => {
                  acknowledge.mutate({
                    id: ackDialog.alertId,
                    data: { staffName: staffName.trim(), notes: ackNotes.trim() || undefined },
                  });
                }}
                className="flex-1 h-9 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {acknowledge.isPending ? "Saving..." : "Confirm Acknowledge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

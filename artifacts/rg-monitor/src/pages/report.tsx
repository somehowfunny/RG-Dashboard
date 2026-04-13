import { useState } from "react";
import { useSubmitRgReport, useListRgPlayers } from "@workspace/api-client-react";
import { RiskBadge } from "@/components/risk-badge";
import { CheckCircle2, Search, AlertTriangle } from "lucide-react";

const CATEGORIES = [
  { value: "aggression", label: "Aggression", desc: "Physical or verbal aggressive behavior" },
  { value: "distress", label: "Distress", desc: "Emotional distress, crying, or signs of desperation" },
  { value: "borrowing_money", label: "Borrowing Money", desc: "Asking other guests or staff for money" },
  { value: "third_party_funds", label: "Third-Party Funds", desc: "Playing with money from others" },
  { value: "loss_chasing", label: "Loss Chasing", desc: "Increasing bets aggressively after losses" },
  { value: "unusual_behavior", label: "Unusual Behavior", desc: "Other behavior outside normal baseline" },
  { value: "external_alert", label: "External Alert", desc: "Alert from external source (financial, credit)" },
  { value: "family_report", label: "Family Report", desc: "Concern reported by family member" },
];

export default function Report() {
  const [playerSearch, setPlayerSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<{ id: number; name: string; loyaltyCardId: string; riskTier: string } | null>(null);
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState(3);
  const [confidence, setConfidence] = useState(3);
  const [notes, setNotes] = useState("");
  const [staffName, setStaffName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { data: playersData } = useListRgPlayers({
    page: 1,
    limit: 8,
    ...(playerSearch ? { search: playerSearch } : {}),
  });

  const submit = useSubmitRgReport({
    mutation: {
      onSuccess: () => {
        setSubmitted(true);
      },
    },
  });

  const handleSubmit = () => {
    if (!selectedPlayer || !category || !staffName || !notes) return;
    submit.mutate({
      data: {
        playerId: selectedPlayer.id,
        staffName,
        category: category as any,
        severity,
        confidence,
        notes,
      },
    });
  };

  if (submitted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Report Submitted</h2>
          <p className="text-sm text-muted-foreground mb-6">
            The incident has been logged. The player's risk score has been updated automatically.
            An alert may have been triggered if the score crossed a threshold.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setSelectedPlayer(null);
              setCategory("");
              setSeverity(3);
              setConfidence(3);
              setNotes("");
            }}
            className="h-9 px-6 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  const scoreDeltaPreview = severity * confidence * 2;

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Report Incident</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Log a staff observation or incident for a monitored player
          </p>
        </div>

        {/* Step 1: Player */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">1. Select Player</h2>

          {selectedPlayer ? (
            <div className="flex items-center justify-between p-3 rounded-md bg-muted/50 border border-border">
              <div>
                <div className="font-medium text-foreground">{selectedPlayer.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground font-mono">{selectedPlayer.loyaltyCardId}</span>
                  <RiskBadge tier={selectedPlayer.riskTier} size="xs" />
                </div>
              </div>
              <button
                onClick={() => { setSelectedPlayer(null); setPlayerSearch(""); }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="search"
                  placeholder="Search player name or card ID..."
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-4 rounded-md bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div className="border border-border rounded-md divide-y divide-border max-h-60 overflow-y-auto">
                {(playersData?.data ?? []).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => { setSelectedPlayer({ id: p.id, name: p.name, loyaltyCardId: p.loyaltyCardId, riskTier: p.riskTier }); }}
                    className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-muted/30 transition-colors text-left"
                  >
                    <div>
                      <div className="text-sm font-medium text-foreground">{p.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{p.loyaltyCardId}</div>
                    </div>
                    <RiskBadge tier={p.riskTier} size="xs" />
                  </button>
                ))}
                {(playersData?.data ?? []).length === 0 && playerSearch && (
                  <div className="px-3 py-4 text-sm text-muted-foreground text-center">No players found</div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Step 2: Category */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">2. Incident Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex flex-col gap-0.5 text-left px-3 py-2.5 rounded-md border transition-colors ${
                  category === cat.value
                    ? "bg-primary/10 border-primary/30 text-primary"
                    : "bg-background border-border text-foreground hover:bg-muted/30"
                }`}
              >
                <span className="text-sm font-medium">{cat.label}</span>
                <span className="text-[11px] text-muted-foreground">{cat.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Severity & Confidence */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">3. Assessment</h2>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm text-foreground">Severity</label>
                <span className={`text-sm font-bold ${severity >= 4 ? "text-red-400" : severity === 3 ? "text-orange-400" : "text-muted-foreground"}`}>
                  {severity}/5 — {["", "Very Low", "Low", "Moderate", "High", "Extreme"][severity]}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-red-500"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                <span>Low</span>
                <span>Extreme</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm text-foreground">Confidence</label>
                <span className="text-sm font-bold text-foreground">{confidence}/5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                <span>Uncertain</span>
                <span>Certain</span>
              </div>
            </div>
            <div className="bg-muted/40 border border-border rounded-md px-3 py-2.5 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Estimated score impact</span>
              <span className="text-sm font-bold text-red-400">+{scoreDeltaPreview} points</span>
            </div>
          </div>
        </div>

        {/* Step 4: Notes & Staff */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">4. Details</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Incident Notes *</label>
              <textarea
                placeholder="Describe what you observed in detail. Be specific about time, location, and behavior..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Your Name / Badge ID *</label>
              <input
                type="text"
                placeholder="Staff name or badge number"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3">
          {(!selectedPlayer || !category || !staffName || !notes) && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <AlertTriangle className="w-3.5 h-3.5" />
              Complete all required fields
            </div>
          )}
          <div className="flex-1" />
          <button
            disabled={!selectedPlayer || !category || !staffName || !notes || submit.isPending}
            onClick={handleSubmit}
            className="h-10 px-6 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submit.isPending ? "Submitting..." : "Submit Incident Report"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useListRgPlayers } from "@workspace/api-client-react";
import { RiskBadge, RiskBar, RiskScore } from "@/components/risk-badge";
import { Link, useSearch } from "wouter";
import { Search, ChevronRight, Clock, Activity } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const TIERS = [
  { value: "", label: "All Tiers" },
  { value: "critical", label: "Critical" },
  { value: "high_risk", label: "High Risk" },
  { value: "at_risk", label: "At Risk" },
  { value: "watch", label: "Watch" },
  { value: "normal", label: "Normal" },
];

export default function Players() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialTier = params.get("tier") ?? "";

  const [searchText, setSearchText] = useState("");
  const [tier, setTier] = useState(initialTier);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setTier(initialTier);
    setPage(1);
  }, [initialTier]);

  const { data, isLoading } = useListRgPlayers({
    page,
    limit: 20,
    ...(tier ? { tier } : {}),
    ...(searchText ? { search: searchText } : {}),
  });

  const players = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Player Registry</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} monitored players</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search name or card ID..."
            value={searchText}
            onChange={(e) => { setSearchText(e.target.value); setPage(1); }}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="flex gap-1.5">
          {TIERS.map((t) => (
            <button
              key={t.value}
              onClick={() => { setTier(t.value); setPage(1); }}
              className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors ${
                tier === t.value
                  ? "bg-primary/15 border-primary/30 text-primary"
                  : "bg-card border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-card-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Player</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Risk Score</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Tier</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">Monitoring</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">Visits/Mo</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">Avg Session</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden xl:table-cell">Last Seen</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden xl:table-cell">Top Drivers</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 9 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 rounded bg-muted animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No players found
                  </td>
                </tr>
              ) : (
                players.map((player) => (
                  <tr key={player.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{player.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{player.loyaltyCardId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <RiskScore score={player.riskScore} size="sm" />
                        <div className="w-20 hidden sm:block">
                          <RiskBar score={player.riskScore} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <RiskBadge tier={player.riskTier} size="xs" />
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs text-muted-foreground capitalize">
                        {player.monitoringLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-foreground">
                        <Activity className="w-3 h-3 text-muted-foreground" />
                        <span>{player.visitsThisMonth}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">
                      {player.avgSessionHours.toFixed(1)}h
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(player.lastSeen), { addSuffix: true })}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell max-w-48">
                      {player.topDrivers.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {player.topDrivers.slice(0, 2).map((d, i) => (
                            <span key={i} className="text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5 truncate max-w-32">
                              {d}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground/50">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/players/${player.id}`}>
                        <button className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-primary hover:underline">
                          Profile <ChevronRight className="w-3 h-3" />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {total > 20 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="h-7 px-3 text-xs border border-border rounded-md bg-card hover:bg-muted disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page * 20 >= total}
                onClick={() => setPage(p => p + 1)}
                className="h-7 px-3 text-xs border border-border rounded-md bg-card hover:bg-muted disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

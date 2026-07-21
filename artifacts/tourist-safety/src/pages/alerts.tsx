import { useListAlerts } from "@workspace/api-client-react";
import { useState } from "react";
import { AlertTriangle, Filter } from "lucide-react";
import { severityColor, severityDot, formatDate } from "@/lib/risk";
import { Link } from "wouter";

const SEVERITIES = ["all", "info", "warning", "danger", "critical"] as const;
type SevFilter = typeof SEVERITIES[number];

export default function Alerts() {
  const { data: alerts, isLoading } = useListAlerts();
  const [filter, setFilter] = useState<SevFilter>("all");

  const filtered = alerts?.filter(a => filter === "all" || a.severity === filter) ?? [];
  const activeCount = alerts?.filter(a => a.isActive).length ?? 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Safety Alerts</h1>
          <p className="text-sm text-muted-foreground mt-1">{activeCount} active alerts across all destinations</p>
        </div>
      </div>

      {/* Severity Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        {SEVERITIES.map(sev => (
          <button
            key={sev}
            onClick={() => setFilter(sev)}
            className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors capitalize ${
              filter === sev
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            {sev === "all" ? "All" : sev}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg h-24 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16">
          <AlertTriangle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No alerts for this filter</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(alert => (
          <div key={alert.id} className={`bg-card border rounded-lg p-5 shadow-sm ${!alert.isActive ? "opacity-60" : "border-card-border"}`}>
            <div className="flex items-start gap-3">
              <span className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${severityDot(alert.severity)}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <h2 className="font-semibold text-foreground text-sm leading-snug">{alert.title}</h2>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded border capitalize ${severityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    {!alert.isActive && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">Expired</span>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{alert.description}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                  <Link href={`/destinations/${alert.destinationId}`} className="hover:text-primary transition-colors font-medium">
                    {alert.destinationName}
                  </Link>
                  <span>&middot;</span>
                  <span>Issued {formatDate(alert.createdAt)}</span>
                  {alert.expiresAt && <><span>&middot;</span><span>Expires {formatDate(alert.expiresAt)}</span></>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

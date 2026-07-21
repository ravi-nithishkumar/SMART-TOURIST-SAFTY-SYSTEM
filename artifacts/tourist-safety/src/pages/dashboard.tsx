import { useGetDestinationsSummary, useGetRecentAlerts, useGetIncidentStats, useListDestinations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AlertTriangle, Globe, FileText, Phone, TrendingUp, ChevronRight, ShieldCheck, ShieldAlert } from "lucide-react";
import { riskColor, severityColor, severityDot, safetyRatingColor, formatDate } from "@/lib/risk";

function StatCard({ label, value, icon: Icon, sub }: { label: string; value: string | number; icon: React.ElementType; sub?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className="p-2.5 bg-primary/8 rounded-md">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDestinationsSummary();
  const { data: recentAlerts } = useGetRecentAlerts();
  const { data: stats } = useGetIncidentStats();
  const { data: destinations } = useListDestinations();

  const criticalDestinations = destinations?.filter(d => d.riskLevel === "high" || d.riskLevel === "extreme") ?? [];
  const safeDestinations = destinations?.filter(d => d.riskLevel === "low") ?? [];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Global Safety Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Live travel intelligence across monitored destinations</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Destinations"
          value={summaryLoading ? "—" : (summary?.totalDestinations ?? 0)}
          icon={Globe}
          sub="Monitored worldwide"
        />
        <StatCard
          label="Avg Safety Score"
          value={summaryLoading ? "—" : `${summary?.avgSafetyRating ?? 0}/10`}
          icon={ShieldCheck}
          sub="Across all destinations"
        />
        <StatCard
          label="Active Alerts"
          value={summaryLoading ? "—" : (summary?.totalAlerts ?? 0)}
          icon={AlertTriangle}
          sub="Last 7 days"
        />
        <StatCard
          label="Reported Incidents"
          value={summaryLoading ? "—" : (summary?.totalIncidents ?? 0)}
          icon={FileText}
          sub="Community reports"
        />
      </div>

      {/* Risk Breakdown */}
      {summary && (
        <div className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Risk Distribution</h2>
          <div className="grid grid-cols-4 gap-3">
            {[
              { level: "low", label: "Low Risk", count: summary.byRiskLevel.low, bar: "bg-emerald-500" },
              { level: "moderate", label: "Moderate", count: summary.byRiskLevel.moderate, bar: "bg-amber-500" },
              { level: "high", label: "High Risk", count: summary.byRiskLevel.high, bar: "bg-orange-500" },
              { level: "extreme", label: "Extreme", count: summary.byRiskLevel.extreme, bar: "bg-red-500" },
            ].map(({ level, label, count, bar }) => (
              <div key={level} className="text-center">
                <div className="text-2xl font-bold text-foreground">{count}</div>
                <div className={`h-1.5 rounded-full mt-2 mb-1.5 ${bar}`} style={{ opacity: count === 0 ? 0.2 : 1 }} />
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="bg-card border border-card-border rounded-lg shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-sm text-foreground">Recent Alerts</h2>
            <Link href="/alerts" className="text-xs text-primary hover:underline flex items-center gap-0.5">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {(!recentAlerts || recentAlerts.length === 0) && (
              <p className="px-5 py-8 text-sm text-muted-foreground text-center">No recent alerts</p>
            )}
            {recentAlerts?.slice(0, 5).map(alert => (
              <div key={alert.id} className="px-5 py-3.5">
                <div className="flex items-start gap-3">
                  <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${severityDot(alert.severity)}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground leading-snug truncate">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.destinationName} &middot; {formatDate(alert.createdAt)}</p>
                  </div>
                  <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded border flex-shrink-0 capitalize ${severityColor(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Incident Stats by Type */}
        <div className="bg-card border border-card-border rounded-lg shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-sm text-foreground">Incidents by Type</h2>
            <Link href="/incidents" className="text-xs text-primary hover:underline flex items-center gap-0.5">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="px-5 py-4 space-y-3">
            {(!stats || stats.byType.length === 0) && (
              <p className="py-4 text-sm text-muted-foreground text-center">No incident data</p>
            )}
            {stats?.byType.sort((a, b) => b.count - a.count).map(({ type, count }) => {
              const max = Math.max(...(stats.byType.map(t => t.count)));
              return (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24 flex-shrink-0 capitalize">{type.replace("-", " ")}</span>
                  <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${(count / max) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-foreground w-4 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* High-Risk Destinations */}
      {criticalDestinations.length > 0 && (
        <div className="bg-card border border-card-border rounded-lg shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-destructive" />
              <h2 className="font-semibold text-sm text-foreground">High-Risk Destinations</h2>
            </div>
            <Link href="/destinations" className="text-xs text-primary hover:underline flex items-center gap-0.5">
              All destinations <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
            {criticalDestinations.map(dest => (
              <Link key={dest.id} href={`/destinations/${dest.id}`} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/40 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground">{dest.name}</div>
                    <div className="text-xs text-muted-foreground">{dest.country}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${safetyRatingColor(dest.safetyRating)}`}>{dest.safetyRating}</span>
                    <span className={`text-xs px-2 py-0.5 rounded border capitalize ${riskColor(dest.riskLevel)}`}>{dest.riskLevel}</span>
                  </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

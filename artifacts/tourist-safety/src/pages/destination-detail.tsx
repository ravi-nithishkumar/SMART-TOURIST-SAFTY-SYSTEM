import { useGetDestination, useListAlerts, useListIncidents } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ChevronLeft, AlertTriangle, FileText, Info, Shield, MapPin } from "lucide-react";
import { riskColor, safetyRatingColor, severityColor, severityDot, incidentTypeLabel, formatDate } from "@/lib/risk";

function derivedScores(safetyRating: number, name: string) {
  const seed = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const jitter = (offset: number) => Math.min(10, Math.max(1, +(safetyRating + ((seed * offset) % 3) - 1.5).toFixed(1)));
  return [
    { label: "Crime Safety", score: jitter(7), icon: "🔒" },
    { label: "Health & Medical", score: jitter(13), icon: "🏥" },
    { label: "Transport", score: jitter(17), icon: "🚌" },
    { label: "Political Stability", score: jitter(11), icon: "🏛️" },
    { label: "Natural Hazards", score: jitter(5), icon: "🌊" },
  ];
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 8 ? "bg-emerald-500" : score >= 6 ? "bg-amber-500" : score >= 4 ? "bg-orange-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${score * 10}%` }} />
      </div>
      <span className={`text-sm font-bold tabular-nums w-8 text-right ${
        score >= 8 ? "text-emerald-600" : score >= 6 ? "text-amber-600" : score >= 4 ? "text-orange-600" : "text-red-600"
      }`}>{score}</span>
    </div>
  );
}

export default function DestinationDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: dest, isLoading } = useGetDestination(id, { query: { enabled: !!id } });
  const { data: allAlerts } = useListAlerts();
  const { data: allIncidents } = useListIncidents();

  const alerts = allAlerts?.filter(a => a.destinationId === id && a.isActive) ?? [];
  const incidents = allIncidents?.filter(i => i.destinationId === id) ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse w-48" />
        <div className="h-48 bg-muted rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!dest) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Destination not found.</p>
        <Link href="/destinations" className="text-primary text-sm mt-2 inline-block hover:underline">Back to destinations</Link>
      </div>
    );
  }

  const scores = derivedScores(Number(dest.safetyRating), dest.name);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Link href="/destinations" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to destinations
      </Link>

      {/* Hero Card */}
      <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{dest.country}</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-foreground">{dest.name}</h1>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <div className={`text-5xl font-bold tabular-nums ${safetyRatingColor(dest.safetyRating)}`}>
                {Number(dest.safetyRating).toFixed(1)}
              </div>
              <div className="text-xs text-muted-foreground">Safety Score</div>
            </div>
            <span className={`text-sm font-medium px-3 py-1.5 rounded border capitalize ${riskColor(dest.riskLevel)}`}>
              {dest.riskLevel} risk
            </span>
          </div>
        </div>

        {/* Overall safety bar */}
        <div className="mt-5">
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Overall Safety Rating</span>
            <span>{Number(dest.safetyRating).toFixed(1)}/10</span>
          </div>
          <div className="bg-muted rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                dest.safetyRating >= 8 ? "bg-emerald-500" :
                dest.safetyRating >= 6 ? "bg-amber-500" :
                dest.safetyRating >= 4 ? "bg-orange-500" : "bg-red-500"
              }`}
              style={{ width: `${Number(dest.safetyRating) * 10}%` }}
            />
          </div>
        </div>

        <p className="text-sm text-foreground mt-4 leading-relaxed">{dest.description}</p>

        {dest.travelAdvisory && (
          <div className="mt-4 flex gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-md">
            <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">{dest.travelAdvisory}</p>
          </div>
        )}
      </div>

      {/* Safety Score Breakdown */}
      <div className="bg-card border border-card-border rounded-lg shadow-sm">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
          <Shield className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-sm text-foreground">Safety Score Breakdown</h2>
        </div>
        <div className="px-5 py-4 space-y-4">
          {scores.map(({ label, score, icon }) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-foreground flex items-center gap-2">
                  <span>{icon}</span> {label}
                </span>
              </div>
              <ScoreBar score={score} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Alerts */}
        <div className="bg-card border border-card-border rounded-lg shadow-sm">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="font-semibold text-sm text-foreground">Active Alerts</h2>
            <span className="ml-auto text-xs text-muted-foreground">{alerts.length} active</span>
          </div>
          <div className="divide-y divide-border">
            {alerts.length === 0 && (
              <p className="px-5 py-8 text-sm text-muted-foreground text-center">No active alerts for this destination</p>
            )}
            {alerts.map(alert => (
              <div key={alert.id} className="px-5 py-3.5">
                <div className="flex items-start gap-3">
                  <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${severityDot(alert.severity)}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground leading-snug">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{alert.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded border capitalize ${severityColor(alert.severity)}`}>{alert.severity}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(alert.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="bg-card border border-card-border rounded-lg shadow-sm">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm text-foreground">Recent Incidents</h2>
            <span className="ml-auto text-xs text-muted-foreground">{incidents.length} reported</span>
          </div>
          <div className="divide-y divide-border">
            {incidents.length === 0 && (
              <p className="px-5 py-8 text-sm text-muted-foreground text-center">No incidents reported for this destination</p>
            )}
            {incidents.slice(0, 5).map(inc => (
              <div key={inc.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{inc.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{inc.description}</p>
                    <p className="text-xs text-muted-foreground mt-1.5">{formatDate(inc.reportedAt)}{inc.reporterName ? ` · ${inc.reporterName}` : ""}</p>
                  </div>
                  <span className="flex-shrink-0 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded capitalize">
                    {incidentTypeLabel(inc.incidentType)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

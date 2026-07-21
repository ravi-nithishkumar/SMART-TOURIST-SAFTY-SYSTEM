import { useListIncidents, useCreateIncident, useListDestinations, getListIncidentsQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, X } from "lucide-react";
import { incidentTypeLabel, formatDate } from "@/lib/risk";
import { Link } from "wouter";

const INCIDENT_TYPES = ["theft", "assault", "scam", "natural-disaster", "health", "traffic", "terrorism", "other"] as const;
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-muted text-muted-foreground border-border",
  verified: "bg-blue-50 text-blue-700 border-blue-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  dismissed: "bg-gray-50 text-gray-500 border-gray-200",
};

export default function Incidents() {
  const { data: incidents, isLoading } = useListIncidents();
  const { data: destinations } = useListDestinations();
  const createIncident = useCreateIncident();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", incidentType: "theft", destinationId: "", reporterName: "" });
  const [typeFilter, setTypeFilter] = useState("all");
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = incidents?.filter(i => typeFilter === "all" || i.incidentType === typeFilter) ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.description || !form.destinationId) return;
    setFormError(null);
    try {
      await createIncident.mutateAsync({
        data: {
          title: form.title,
          description: form.description,
          incidentType: form.incidentType as any,
          destinationId: Number(form.destinationId),
          reporterName: form.reporterName || null,
        }
      });
      queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
      setForm({ title: "", description: "", incidentType: "theft", destinationId: "", reporterName: "" });
      setShowForm(false);
    } catch {
      setFormError("Could not submit report. Please check all required fields and try again.");
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Incidents</h1>
          <p className="text-sm text-muted-foreground mt-1">{incidents?.length ?? "—"} community-reported incidents</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Report Incident"}
        </button>
      </div>

      {/* Report Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-primary/30 rounded-lg p-5 shadow-sm space-y-4 animate-in slide-in-from-top duration-200">
          <h2 className="font-semibold text-foreground text-sm">Report a New Incident</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Title *</label>
              <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Brief description of the incident"
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Type *</label>
              <select value={form.incidentType} onChange={e => setForm(f => ({ ...f, incidentType: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring">
                {INCIDENT_TYPES.map(t => <option key={t} value={t}>{incidentTypeLabel(t)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Destination *</label>
              <select required value={form.destinationId} onChange={e => setForm(f => ({ ...f, destinationId: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select destination...</option>
                {destinations?.map(d => <option key={d.id} value={d.id}>{d.name}, {d.country}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Description *</label>
              <textarea required value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe what happened in detail..."
                rows={3}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Your Name (optional)</label>
              <input value={form.reporterName} onChange={e => setForm(f => ({ ...f, reporterName: e.target.value }))}
                placeholder="Anonymous"
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={createIncident.isPending}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50">
              {createIncident.isPending ? "Submitting..." : "Submit Report"}
            </button>
            <p className="text-xs text-muted-foreground">Reports are reviewed before being verified</p>
          </div>
          {formError && (
            <p className="text-sm text-red-600">{formError}</p>
          )}
        </form>
      )}

      {/* Type Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setTypeFilter("all")}
          className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
            typeFilter === "all" ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/40"
          }`}
        >All</button>
        {INCIDENT_TYPES.map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors capitalize ${
              typeFilter === t ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/40"
            }`}>
            {incidentTypeLabel(t)}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg h-24 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16">
          <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No incidents reported</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(inc => (
          <div key={inc.id} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h2 className="font-semibold text-foreground text-sm">{inc.title}</h2>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded border border-border capitalize">
                        {incidentTypeLabel(inc.incidentType)}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded border capitalize ${STATUS_COLORS[inc.status] ?? STATUS_COLORS.pending}`}>
                        {inc.status}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{inc.description}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground flex-wrap">
                  <Link href={`/destinations/${inc.destinationId}`} className="hover:text-primary transition-colors font-medium">
                    {inc.destinationName}
                  </Link>
                  <span>&middot;</span>
                  <span>{formatDate(inc.reportedAt)}</span>
                  {inc.reporterName && <><span>&middot;</span><span>Reported by {inc.reporterName}</span></>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

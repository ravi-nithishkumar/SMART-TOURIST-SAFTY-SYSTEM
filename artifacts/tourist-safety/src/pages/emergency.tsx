import { useListEmergencyContacts } from "@workspace/api-client-react";
import { useState } from "react";
import { Phone, Search, Shield } from "lucide-react";
import { serviceTypeLabel } from "@/lib/risk";

const SERVICE_ICONS: Record<string, string> = {
  police: "🚔", ambulance: "🚑", fire: "🚒", coastguard: "⛵",
  embassy: "🏛️", "tourist-police": "👮", general: "📞",
};

const SERVICE_COLORS: Record<string, string> = {
  police: "bg-blue-50 border-blue-200 text-blue-800",
  ambulance: "bg-red-50 border-red-200 text-red-800",
  fire: "bg-orange-50 border-orange-200 text-orange-800",
  coastguard: "bg-cyan-50 border-cyan-200 text-cyan-800",
  embassy: "bg-purple-50 border-purple-200 text-purple-800",
  "tourist-police": "bg-emerald-50 border-emerald-200 text-emerald-800",
  general: "bg-gray-50 border-gray-200 text-gray-700",
};

export default function Emergency() {
  const { data: contacts, isLoading } = useListEmergencyContacts();
  const [search, setSearch] = useState("");

  const filtered = contacts?.filter(c =>
    c.country.toLowerCase().includes(search.toLowerCase()) ||
    c.serviceName.toLowerCase().includes(search.toLowerCase()) ||
    c.serviceType.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  // Group by country
  const grouped = filtered.reduce<Record<string, typeof filtered>>((acc, c) => {
    if (!acc[c.country]) acc[c.country] = [];
    acc[c.country].push(c);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* SOS Banner */}
      <div className="bg-red-600 text-white rounded-lg p-5 flex items-center gap-4">
        <div className="p-3 bg-white/15 rounded-full">
          <Phone className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-bold text-lg">In immediate danger?</h2>
          <p className="text-sm text-red-100 mt-0.5">Call local emergency services immediately. In most of Europe: <strong>112</strong>. In North America: <strong>911</strong>.</p>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Emergency Contacts</h1>
        <p className="text-sm text-muted-foreground mt-1">Emergency numbers organized by country and service type</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search by country or service..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-card border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg h-32 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && Object.keys(grouped).length === 0 && (
        <div className="text-center py-16">
          <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No contacts found</p>
        </div>
      )}

      <div className="space-y-5">
        {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([country, contacts]) => (
          <div key={country} className="bg-card border border-card-border rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border bg-muted/30">
              <h2 className="font-semibold text-foreground text-sm">{country}</h2>
            </div>
            <div className="divide-y divide-border">
              {contacts.map(contact => (
                <div key={contact.id} className="px-5 py-4 flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-md border flex items-center justify-center text-lg flex-shrink-0 ${SERVICE_COLORS[contact.serviceType] ?? SERVICE_COLORS.general}`}>
                    {SERVICE_ICONS[contact.serviceType] ?? "📞"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-foreground">{contact.serviceName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded border ${SERVICE_COLORS[contact.serviceType] ?? SERVICE_COLORS.general}`}>
                        {serviceTypeLabel(contact.serviceType)}
                      </span>
                    </div>
                    {contact.description && <p className="text-xs text-muted-foreground mt-0.5">{contact.description}</p>}
                  </div>
                  <a
                    href={`tel:${contact.phoneNumber}`}
                    className="flex-shrink-0 flex items-center gap-2 px-3.5 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md hover:opacity-90 transition-opacity"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {contact.phoneNumber}
                  </a>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useListDestinations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useState, useMemo } from "react";
import { Search, Globe } from "lucide-react";
import { riskColor, safetyRatingColor } from "@/lib/risk";

const RISK_LEVELS = ["all", "low", "moderate", "high", "extreme"] as const;
type RiskFilter = typeof RISK_LEVELS[number];

const REGIONS: Record<string, string[]> = {
  "All": [],
  "India": ["India"],
  "South Asia": ["Pakistan", "Nepal", "Bangladesh", "Sri Lanka", "Bhutan", "Myanmar", "Maldives"],
  "Europe": ["United Kingdom", "Germany", "Spain", "Netherlands", "Austria", "Czech Republic", "Hungary", "Greece", "Turkey", "Portugal", "Switzerland", "Sweden", "Norway", "Denmark", "France", "Italy"],
  "Americas": ["USA", "Canada", "Mexico", "Brazil", "Argentina", "Peru", "Colombia"],
  "Asia Pacific": ["Japan", "China", "South Korea", "Singapore", "Malaysia", "Indonesia", "Vietnam", "Cambodia", "Thailand", "Australia"],
  "Middle East": ["UAE", "Qatar", "Oman", "Saudi Arabia", "Israel", "Jordan", "Afghanistan"],
  "Africa": ["Kenya", "South Africa", "Morocco", "Egypt", "Nigeria", "Tanzania", "Ethiopia", "Ghana"],
};

function getRegion(country: string): string {
  for (const [region, countries] of Object.entries(REGIONS)) {
    if (region === "All") continue;
    if (countries.includes(country)) return region;
  }
  if (country === "India") return "India";
  return "Other";
}

export default function Destinations() {
  const { data: destinations, isLoading } = useListDestinations();
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [regionFilter, setRegionFilter] = useState("All");

  const filtered = useMemo(() => {
    return destinations?.filter(d => {
      const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.country.toLowerCase().includes(search.toLowerCase());
      const matchesRisk = riskFilter === "all" || d.riskLevel === riskFilter;
      const matchesRegion = regionFilter === "All" ||
        (regionFilter === "India" ? d.country === "India" :
         REGIONS[regionFilter]?.includes(d.country));
      return matchesSearch && matchesRisk && matchesRegion;
    }) ?? [];
  }, [destinations, search, riskFilter, regionFilter]);

  const regionCounts = useMemo(() => {
    if (!destinations) return {};
    const counts: Record<string, number> = { "All": destinations.length };
    destinations.forEach(d => {
      const r = d.country === "India" ? "India" : getRegion(d.country);
      counts[r] = (counts[r] ?? 0) + 1;
      if (r !== "India") {
        // also count in the matching named region
      }
    });
    Object.keys(REGIONS).forEach(r => {
      if (r === "All") return;
      counts[r] = destinations.filter(d =>
        r === "India" ? d.country === "India" : REGIONS[r]?.includes(d.country)
      ).length;
    });
    return counts;
  }, [destinations]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Destinations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Safety intelligence for {destinations?.length ?? "—"} monitored locations
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search destinations or countries..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-card border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Region filter */}
      <div className="flex gap-1.5 flex-wrap">
        {Object.keys(REGIONS).map(region => (
          <button
            key={region}
            onClick={() => setRegionFilter(region)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              regionFilter === region
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            {region}
            {regionCounts[region] !== undefined && (
              <span className="ml-1.5 opacity-60">{regionCounts[region]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Risk filter */}
      <div className="flex gap-1.5 flex-wrap items-center">
        <span className="text-xs text-muted-foreground mr-1">Risk:</span>
        {RISK_LEVELS.map(level => (
          <button
            key={level}
            onClick={() => setRiskFilter(level)}
            className={`px-3 py-1 text-xs font-medium rounded border transition-colors capitalize ${
              riskFilter === level
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            {level === "all" ? "All Risks" : level}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg h-32 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && (
        <p className="text-xs text-muted-foreground -mt-2">
          Showing {filtered.length} of {destinations?.length ?? 0} destinations
        </p>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16">
          <Globe className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No destinations match your filters</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(dest => (
          <Link
            key={dest.id}
            href={`/destinations/${dest.id}`}
            className="group bg-card border border-card-border rounded-lg p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 block"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="font-semibold text-foreground group-hover:text-primary transition-colors">{dest.name}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{dest.country}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className={`text-2xl font-bold tabular-nums ${safetyRatingColor(dest.safetyRating)}`}>
                  {Number(dest.safetyRating).toFixed(1)}
                </span>
                <span className="text-xs text-muted-foreground">/10</span>
              </div>
            </div>

            <div className="mb-3">
              <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    dest.safetyRating >= 8 ? "bg-emerald-500" :
                    dest.safetyRating >= 6 ? "bg-amber-500" :
                    dest.safetyRating >= 4 ? "bg-orange-500" : "bg-red-500"
                  }`}
                  style={{ width: `${Number(dest.safetyRating) * 10}%` }}
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{dest.description}</p>

            <span className={`text-xs font-medium px-2.5 py-1 rounded border capitalize ${riskColor(dest.riskLevel)}`}>
              {dest.riskLevel} risk
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

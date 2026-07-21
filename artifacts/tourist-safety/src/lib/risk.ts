export type RiskLevel = "low" | "moderate" | "high" | "extreme";
export type Severity = "info" | "warning" | "danger" | "critical";

export function riskColor(level: RiskLevel | string) {
  switch (level) {
    case "low": return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "moderate": return "text-amber-700 bg-amber-50 border-amber-200";
    case "high": return "text-orange-700 bg-orange-50 border-orange-200";
    case "extreme": return "text-red-700 bg-red-50 border-red-200";
    default: return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

export function severityColor(s: Severity | string) {
  switch (s) {
    case "info": return "text-blue-700 bg-blue-50 border-blue-200";
    case "warning": return "text-amber-700 bg-amber-50 border-amber-200";
    case "danger": return "text-orange-700 bg-orange-50 border-orange-200";
    case "critical": return "text-red-700 bg-red-50 border-red-200";
    default: return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

export function severityDot(s: Severity | string) {
  switch (s) {
    case "info": return "bg-blue-500";
    case "warning": return "bg-amber-500";
    case "danger": return "bg-orange-500";
    case "critical": return "bg-red-500";
    default: return "bg-gray-400";
  }
}

export function safetyRatingColor(r: number) {
  if (r >= 8) return "text-emerald-600";
  if (r >= 6) return "text-amber-600";
  if (r >= 4) return "text-orange-600";
  return "text-red-600";
}

export function incidentTypeLabel(t: string) {
  const map: Record<string, string> = {
    theft: "Theft", assault: "Assault", scam: "Scam",
    "natural-disaster": "Natural Disaster", health: "Health",
    traffic: "Traffic", terrorism: "Terrorism", other: "Other",
  };
  return map[t] ?? t;
}

export function serviceTypeLabel(t: string) {
  const map: Record<string, string> = {
    police: "Police", ambulance: "Ambulance", fire: "Fire",
    coastguard: "Coast Guard", embassy: "Embassy",
    "tourist-police": "Tourist Police", general: "General",
  };
  return map[t] ?? t;
}

export function tipCategoryLabel(c: string) {
  const map: Record<string, string> = {
    general: "General", transportation: "Transportation",
    accommodation: "Accommodation", health: "Health",
    money: "Money", communication: "Communication",
    cultural: "Cultural", emergency: "Emergency",
  };
  return map[c] ?? c;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

import { useListTips } from "@workspace/api-client-react";
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { tipCategoryLabel } from "@/lib/risk";

const CATEGORIES = [
  "all", "general", "transportation", "accommodation", "health",
  "money", "communication", "cultural", "emergency"
] as const;

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-slate-100 text-slate-700 border-slate-200",
  transportation: "bg-blue-50 text-blue-700 border-blue-200",
  accommodation: "bg-purple-50 text-purple-700 border-purple-200",
  health: "bg-green-50 text-green-700 border-green-200",
  money: "bg-amber-50 text-amber-700 border-amber-200",
  communication: "bg-cyan-50 text-cyan-700 border-cyan-200",
  cultural: "bg-rose-50 text-rose-700 border-rose-200",
  emergency: "bg-red-50 text-red-700 border-red-200",
};

const CATEGORY_ICONS: Record<string, string> = {
  general: "📋", transportation: "🚗", accommodation: "🏨", health: "💊",
  money: "💳", communication: "📡", cultural: "🌏", emergency: "🆘",
};

export default function Tips() {
  const { data: tips, isLoading } = useListTips();
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = tips?.filter(t => activeCategory === "all" || t.category === activeCategory) ?? [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Safety Tips</h1>
        <p className="text-sm text-muted-foreground mt-1">{tips?.length ?? "—"} expert travel safety recommendations</p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors capitalize ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            {cat === "all" ? "All Tips" : tipCategoryLabel(cat)}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg h-32 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16">
          <Lightbulb className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No tips in this category</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(tip => (
          <div key={tip.id} className="bg-card border border-card-border rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-md border flex items-center justify-center text-lg flex-shrink-0 ${CATEGORY_COLORS[tip.category] ?? CATEGORY_COLORS.general}`}>
                {CATEGORY_ICONS[tip.category] ?? "📋"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="font-semibold text-foreground text-sm leading-snug">{tip.title}</h2>
                  <span className={`flex-shrink-0 text-xs px-2 py-0.5 rounded border capitalize ${CATEGORY_COLORS[tip.category] ?? CATEGORY_COLORS.general}`}>
                    {tipCategoryLabel(tip.category)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{tip.content}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

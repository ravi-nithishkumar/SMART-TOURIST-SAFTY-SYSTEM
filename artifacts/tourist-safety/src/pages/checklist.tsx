import { useState, useEffect } from "react";
import { CheckSquare, Square, RotateCcw, ClipboardCheck } from "lucide-react";

type Item = { id: string; label: string; detail?: string };
type Section = { title: string; emoji: string; items: Item[] };

const SECTIONS: Section[] = [
  {
    title: "Before You Leave",
    emoji: "🏠",
    items: [
      { id: "b1", label: "Purchase travel insurance", detail: "Ensure it covers medical evacuation and emergency hospitalisation." },
      { id: "b2", label: "Register with your country's embassy", detail: "Visit smartraveller.gov.in or your national travel registration portal." },
      { id: "b3", label: "Make digital copies of all documents", detail: "Passport, visa, insurance, tickets. Store in cloud and email to yourself." },
      { id: "b4", label: "Share your itinerary with someone at home", detail: "Include hotel names, flight numbers, and a check-in schedule." },
      { id: "b5", label: "Save local emergency numbers", detail: "Police 100, Ambulance 108, Fire 101, Women's Helpline 1091." },
      { id: "b6", label: "Download offline maps for your destination", detail: "Google Maps and Maps.me support offline downloads." },
      { id: "b7", label: "Check travel advisories & visa requirements", detail: "Visit mea.gov.in or your government's official travel advisory page." },
      { id: "b8", label: "Get required vaccinations & health clearances", detail: "Consult a travel health clinic at least 4–6 weeks before departure." },
      { id: "b9", label: "Notify your bank of travel dates", detail: "Avoid card blocks due to suspicious overseas transactions." },
      { id: "b10", label: "Pack a basic first-aid kit", detail: "Include ORS packets, antiseptic, pain relievers, and any prescription meds." },
    ],
  },
  {
    title: "At Your Destination",
    emoji: "✈️",
    items: [
      { id: "d1", label: "Note the nearest hospital or clinic", detail: "Ask your hotel for the closest 24-hour medical facility." },
      { id: "d2", label: "Carry a physical copy of your passport", detail: "Keep the original locked in your hotel safe when possible." },
      { id: "d3", label: "Exchange currency only at official bureaus", detail: "Avoid street money changers — you may get counterfeit notes." },
      { id: "d4", label: "Use only registered taxis or ride-hailing apps", detail: "Prefer Ola, Uber, or pre-paid taxi counters at airports." },
      { id: "d5", label: "Secure valuables in hotel safe", detail: "Do not carry all cash and cards at once — split them." },
      { id: "d6", label: "Stay aware in crowded tourist areas", detail: "Pickpockets target distracted tourists near monuments and markets." },
      { id: "d7", label: "Respect local laws and customs", detail: "Research dress codes, photography rules, and prohibited items." },
      { id: "d8", label: "Avoid accepting unsolicited invitations", detail: "Be cautious of strangers offering 'free' tours, rides, or meals." },
      { id: "d9", label: "Keep emergency contacts accessible offline", detail: "Screenshot or write down key numbers — don't rely on internet access." },
      { id: "d10", label: "Check in regularly with someone at home", detail: "A daily text or call lets someone know you are safe." },
    ],
  },
  {
    title: "Health & Wellness",
    emoji: "💊",
    items: [
      { id: "h1", label: "Drink only bottled or purified water", detail: "In India and South Asia, avoid tap water and ice from unknown sources." },
      { id: "h2", label: "Use sunscreen and carry a water bottle", detail: "Heat exhaustion is common — stay hydrated in hot climates." },
      { id: "h3", label: "Take malaria / dengue precautions if applicable", detail: "Use mosquito repellent and wear full sleeves in endemic areas." },
      { id: "h4", label: "Avoid street food from unhygienic stalls", detail: "Stick to cooked, hot food. Stomach bugs are the #1 tourist complaint." },
      { id: "h5", label: "Carry a list of any allergies or medical conditions", detail: "In English and the local language if possible." },
    ],
  },
  {
    title: "Digital & Financial Safety",
    emoji: "💳",
    items: [
      { id: "f1", label: "Use a VPN on public Wi-Fi", detail: "Hotel and café Wi-Fi can be monitored. Use a VPN for banking." },
      { id: "f2", label: "Enable two-factor authentication on key apps", detail: "Banking, email, and social accounts should have 2FA enabled." },
      { id: "f3", label: "Carry a backup payment method", detail: "One card can fail or get blocked. Always have a backup." },
      { id: "f4", label: "Use ATMs inside banks or malls only", detail: "Standalone ATMs on streets are more vulnerable to skimming." },
      { id: "f5", label: "Never share card PINs or OTPs with anyone", detail: "Banks never ask for OTPs. Scammers posing as bank staff do." },
    ],
  },
];

const STORAGE_KEY = "tourist-safety-checklist";

export default function Checklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setChecked(JSON.parse(saved));
    } catch {}
  }, []);

  function toggle(id: string) {
    setChecked(prev => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function reset() {
    setChecked({});
    localStorage.removeItem(STORAGE_KEY);
  }

  const allItems = SECTIONS.flatMap(s => s.items);
  const totalChecked = allItems.filter(i => checked[i.id]).length;
  const totalItems = allItems.length;
  const pct = Math.round((totalChecked / totalItems) * 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">Travel Safety Checklist</h1>
          <p className="text-sm text-muted-foreground mt-1">Complete these steps for a safer trip</p>
        </div>
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground border border-border rounded-md hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset all
        </button>
      </div>

      {/* Progress */}
      <div className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className={`w-5 h-5 ${pct === 100 ? "text-emerald-500" : "text-primary"}`} />
            <span className="font-semibold text-foreground text-sm">
              {pct === 100 ? "All done! You're travel-ready 🎉" : `${totalChecked} of ${totalItems} completed`}
            </span>
          </div>
          <span className={`text-2xl font-bold tabular-nums ${pct === 100 ? "text-emerald-500" : pct >= 60 ? "text-amber-500" : "text-muted-foreground"}`}>
            {pct}%
          </span>
        </div>
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-primary"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {SECTIONS.map(section => {
          const sectionChecked = section.items.filter(i => checked[i.id]).length;
          return (
            <div key={section.title} className="bg-card border border-card-border rounded-lg shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border bg-muted/30 flex items-center justify-between">
                <h2 className="font-semibold text-sm text-foreground">
                  {section.emoji} {section.title}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {sectionChecked}/{section.items.length}
                </span>
              </div>
              <div className="divide-y divide-border">
                {section.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className="w-full flex items-start gap-3 px-5 py-3.5 text-left hover:bg-muted/20 transition-colors"
                  >
                    {checked[item.id]
                      ? <CheckSquare className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      : <Square className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    }
                    <div className="min-w-0">
                      <p className={`text-sm font-medium leading-snug ${checked[item.id] ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {item.label}
                      </p>
                      {item.detail && (
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.detail}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

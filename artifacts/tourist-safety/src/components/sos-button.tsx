import { useState } from "react";
import { Phone, X, AlertTriangle } from "lucide-react";

const QUICK_NUMBERS = [
  { label: "Police", number: "100", icon: "🚔", color: "bg-blue-600" },
  { label: "Ambulance", number: "108", icon: "🚑", color: "bg-red-600" },
  { label: "Fire Brigade", number: "101", icon: "🚒", color: "bg-orange-600" },
  { label: "Women Helpline", number: "1091", icon: "👩", color: "bg-purple-600" },
  { label: "Child Helpline", number: "1098", icon: "🧒", color: "bg-pink-600" },
  { label: "Tourist Helpline", number: "1363", icon: "🗺️", color: "bg-emerald-600" },
  { label: "Disaster Mgmt", number: "1077", icon: "⚠️", color: "bg-amber-600" },
  { label: "Europe / Intl", number: "112", icon: "🌍", color: "bg-gray-600" },
];

export function SosButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating SOS Button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-red-600 text-white font-black text-sm shadow-lg hover:bg-red-700 active:scale-95 transition-all duration-150 flex items-center justify-center border-4 border-white"
        style={{ boxShadow: "0 0 0 3px rgba(220,38,38,0.3), 0 8px 24px rgba(220,38,38,0.4)" }}
        aria-label="SOS Emergency"
      >
        SOS
      </button>

      {/* Modal Overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            {/* Header */}
            <div className="bg-red-600 text-white px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-lg leading-none">Emergency SOS</h2>
                  <p className="text-red-100 text-xs mt-1">Tap a number to call instantly</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Numbers Grid */}
            <div className="p-4 grid grid-cols-2 gap-2.5">
              {QUICK_NUMBERS.map(n => (
                <a
                  key={n.number}
                  href={`tel:${n.number}`}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 active:scale-[0.97] transition-all"
                >
                  <div className={`w-9 h-9 ${n.color} rounded-lg flex items-center justify-center text-base flex-shrink-0`}>
                    {n.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500 leading-none mb-0.5">{n.label}</div>
                    <div className="font-bold text-gray-900 text-lg leading-none flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {n.number}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Footer note */}
            <div className="px-5 pb-5 text-center">
              <p className="text-xs text-gray-400">
                These numbers are for India. For international emergencies dial <strong>112</strong>.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

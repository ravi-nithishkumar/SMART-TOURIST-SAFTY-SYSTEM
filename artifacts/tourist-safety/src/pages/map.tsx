import { useEffect, useRef, useState } from "react";
import { useListDestinations } from "@workspace/api-client-react";
import { LocateFixed, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

const COORDS: Record<string, [number, number]> = {
  // ── Original destinations ──
  Paris: [48.8566, 2.3522],
  Bangkok: [13.7563, 100.5018],
  "Medellín": [6.2442, -75.5812],
  Tokyo: [35.6762, 139.6503],
  Nairobi: [-1.2921, 36.8219],
  Dubai: [25.2048, 55.2708],
  Kabul: [34.5553, 69.2075],
  Rome: [41.9028, 12.4964],

  // ── South Asia neighbours ──
  "New Delhi": [28.6139, 77.2090],
  Mumbai: [19.0760, 72.8777],
  Islamabad: [33.6844, 73.0479],
  Kathmandu: [27.7172, 85.3240],
  Dhaka: [23.8103, 90.4125],
  Colombo: [6.9271, 79.8612],
  Thimphu: [27.4728, 89.6390],
  Yangon: [16.8661, 96.1951],
  "Malé": [4.1755, 73.5093],

  // ── Indian states ──
  Kerala: [8.5241, 76.9366],
  Goa: [15.4909, 73.8278],
  Karnataka: [12.9716, 77.5946],
  "Tamil Nadu": [13.0827, 80.2707],
  Telangana: [17.3850, 78.4867],
  "Andhra Pradesh": [16.5062, 80.6480],
  Rajasthan: [26.9124, 75.7873],
  Gujarat: [23.2156, 72.6369],
  Maharashtra: [18.5204, 73.8567],
  "Himachal Pradesh": [31.1048, 77.1734],
  Uttarakhand: [30.3165, 78.0322],
  Punjab: [31.6340, 74.8723],
  Haryana: [30.7333, 76.7794],
  "Uttar Pradesh": [26.8467, 80.9462],
  "Madhya Pradesh": [23.2599, 77.4126],
  Bihar: [25.5941, 85.1376],
  Jharkhand: [23.3441, 85.3096],
  Chhattisgarh: [21.2514, 81.6296],
  "West Bengal": [22.5726, 88.3639],
  Odisha: [20.2961, 85.8245],
  Sikkim: [27.3314, 88.6138],
  Assam: [26.1445, 91.7362],
  Meghalaya: [25.5788, 91.8933],
  "Arunachal Pradesh": [27.0844, 93.6053],
  Manipur: [24.8170, 93.9368],
  Nagaland: [25.6751, 94.1086],
  Mizoram: [23.7271, 92.7176],
  Tripura: [23.8315, 91.2868],
  "Andaman and Nicobar Islands": [11.6234, 92.7265],
  "Jammu and Kashmir": [34.0837, 74.7973],
  Ladakh: [34.1526, 77.5771],
  Puducherry: [11.9416, 79.8083],

  // ── Indian tourist cities ──
  Agra: [27.1767, 78.0081],
  Varanasi: [25.3176, 82.9739],
  Jaipur: [26.9124, 75.7873],
  Udaipur: [24.5854, 73.7125],
  Jodhpur: [26.2389, 73.0243],
  Jaisalmer: [26.9157, 70.9083],
  Amritsar: [31.6340, 74.8723],
  Mysuru: [12.2958, 76.6394],
  Kochi: [9.9312, 76.2673],
  Darjeeling: [27.0360, 88.2627],
  Rishikesh: [30.0869, 78.2676],
  Manali: [32.2396, 77.1887],
  Hampi: [15.3350, 76.4600],
  Ooty: [11.4064, 76.6932],
  Pushkar: [26.4899, 74.5510],

  // ── Europe ──
  London: [51.5074, -0.1278],
  Berlin: [52.5200, 13.4050],
  Madrid: [40.4168, -3.7038],
  Barcelona: [41.3851, 2.1734],
  Amsterdam: [52.3676, 4.9041],
  Vienna: [48.2082, 16.3738],
  Prague: [50.0755, 14.4378],
  Budapest: [47.4979, 19.0402],
  Athens: [37.9838, 23.7275],
  Istanbul: [41.0082, 28.9784],
  Lisbon: [38.7223, -9.1393],
  Zurich: [47.3769, 8.5417],
  Stockholm: [59.3293, 18.0686],
  Oslo: [59.9139, 10.7522],
  Copenhagen: [55.6761, 12.5683],

  // ── Americas ──
  "New York": [40.7128, -74.0060],
  "Los Angeles": [34.0522, -118.2437],
  Toronto: [43.6532, -79.3832],
  Vancouver: [49.2827, -123.1207],
  "Mexico City": [19.4326, -99.1332],
  "Cancún": [21.1619, -86.8515],
  "Rio de Janeiro": [-22.9068, -43.1729],
  "Buenos Aires": [-34.6037, -58.3816],
  Lima: [-12.0464, -77.0428],

  // ── Asia Pacific ──
  Sydney: [-33.8688, 151.2093],
  Bali: [-8.3405, 115.0920],
  Singapore: [1.3521, 103.8198],
  "Kuala Lumpur": [3.1390, 101.6869],
  Seoul: [37.5665, 126.9780],
  Beijing: [39.9042, 116.4074],
  "Ho Chi Minh City": [10.8231, 106.6297],
  Hanoi: [21.0285, 105.8542],
  "Siem Reap": [13.3671, 103.8448],

  // ── Middle East & Africa ──
  Cairo: [30.0444, 31.2357],
  Marrakech: [31.6295, -7.9811],
  "Cape Town": [-33.9249, 18.4241],
  Doha: [25.2854, 51.5310],
  Muscat: [23.5880, 58.3829],
  Jerusalem: [31.7683, 35.2137],
};

function riskHex(level: string) {
  switch (level) {
    case "low": return "#10b981";
    case "moderate": return "#f59e0b";
    case "high": return "#f97316";
    case "extreme": return "#ef4444";
    default: return "#6b7280";
  }
}

function riskLabel(level: string) {
  return level.charAt(0).toUpperCase() + level.slice(1) + " Risk";
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type Destination = {
  id: number;
  name: string;
  country: string;
  description?: string | null;
  safetyRating: string | number;
  riskLevel: string;
};

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const userMarkerRef = useRef<unknown>(null);
  const { data: destinations, isLoading } = useListDestinations();

  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [nearest, setNearest] = useState<{ dest: Destination; km: number } | null>(null);

  useEffect(() => {
    if (!destinations || !mapRef.current || mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      const map = L.map(mapRef.current!, {
        center: [20, 20],
        zoom: 2,
        minZoom: 2,
        maxZoom: 12,
      });

      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      destinations.forEach((dest) => {
        const coords = COORDS[dest.name];
        if (!coords) return;

        const color = riskHex(dest.riskLevel);
        const score = Number(dest.safetyRating).toFixed(1);

        const icon = L.divIcon({
          className: "",
          html: `<div style="
            background:${color};color:white;border:2px solid white;
            border-radius:50%;width:36px;height:36px;
            display:flex;align-items:center;justify-content:center;
            font-weight:700;font-size:11px;
            box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;
          ">${score}</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker(coords, { icon }).addTo(map);
        marker.bindPopup(`
          <div style="min-width:180px;font-family:sans-serif;">
            <div style="font-weight:700;font-size:14px;margin-bottom:3px;">${dest.name}</div>
            <div style="color:#6b7280;font-size:11px;margin-bottom:7px;">${dest.country}</div>
            <div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;">
              <span style="background:${color};color:white;border-radius:4px;padding:2px 7px;font-size:11px;font-weight:600;">
                ${riskLabel(dest.riskLevel)}
              </span>
              <span style="font-weight:700;color:${color};font-size:14px;">${score}<span style="font-size:10px;color:#9ca3af">/10</span></span>
            </div>
            <div style="font-size:11px;color:#374151;line-height:1.5;">${dest.description ?? ""}</div>
          </div>
        `, { maxWidth: 240 });
      });
    });

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, [destinations]);

  function locateMe() {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    setNearest(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserPos({ lat, lng });
        setLocating(false);

        import("leaflet").then((L) => {
          const map = mapInstanceRef.current as import("leaflet").Map | null;
          if (!map) return;

          if (userMarkerRef.current) {
            (userMarkerRef.current as { remove: () => void }).remove();
          }

          const pulseIcon = L.divIcon({
            className: "",
            html: `
              <div style="position:relative;width:24px;height:24px;">
                <div style="position:absolute;inset:0;border-radius:50%;background:rgba(59,130,246,0.25);animation:pulse 1.8s ease-out infinite;"></div>
                <div style="position:absolute;inset:5px;border-radius:50%;background:#3b82f6;border:2px solid white;box-shadow:0 2px 6px rgba(59,130,246,0.5);"></div>
              </div>
              <style>@keyframes pulse{0%{transform:scale(1);opacity:0.8}100%{transform:scale(2.8);opacity:0}}</style>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const marker = L.marker([lat, lng], { icon: pulseIcon }).addTo(map);
          userMarkerRef.current = marker;
          marker.bindPopup(
            `<div style="font-family:sans-serif;font-weight:600;">📍 Your Location<br/><span style="font-size:11px;color:#6b7280;">${lat.toFixed(4)}°, ${lng.toFixed(4)}°</span></div>`
          );
          map.setView([lat, lng], 6);

          if (destinations) {
            let minKm = Infinity;
            let closestDest: Destination | null = null;
            destinations.forEach((dest) => {
              const coords = COORDS[dest.name];
              if (!coords) return;
              const km = haversineKm(lat, lng, coords[0], coords[1]);
              if (km < minKm) { minKm = km; closestDest = dest as Destination; }
            });
            if (closestDest) setNearest({ dest: closestDest, km: Math.round(minKm) });
          }
        });
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "Location access denied. Please allow location in your browser."
            : "Could not determine your location. Try again."
        );
      },
      { timeout: 10000 }
    );
  }

  const mappedCount = destinations?.filter(d => COORDS[d.name]).length ?? 0;

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground mb-1">Risk Map</h1>
          <p className="text-muted-foreground">
            {mappedCount} destinations plotted worldwide
          </p>
        </div>
        <Button onClick={locateMe} disabled={locating || isLoading} className="flex items-center gap-2">
          {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
          {locating ? "Locating…" : "My Location"}
        </Button>
      </div>

      {locationError && (
        <div className="mb-4 flex items-center gap-2 text-sm text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-4 py-3">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {locationError}
        </div>
      )}

      {nearest && (
        <div
          className="mb-4 rounded-xl border px-5 py-4 flex items-center gap-5 flex-wrap"
          style={{ borderColor: riskHex(nearest.dest.riskLevel) + "55", background: riskHex(nearest.dest.riskLevel) + "0d" }}
        >
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg border-2 border-white shadow flex-shrink-0"
            style={{ background: riskHex(nearest.dest.riskLevel) }}>
            {Number(nearest.dest.safetyRating).toFixed(1)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-semibold text-foreground">📍 Nearest Monitored Destination</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                style={{ background: riskHex(nearest.dest.riskLevel) }}>
                {riskLabel(nearest.dest.riskLevel)}
              </span>
            </div>
            <div className="text-lg font-bold text-foreground">{nearest.dest.name}, {nearest.dest.country}</div>
            <div className="text-sm text-muted-foreground">{nearest.km.toLocaleString()} km from your location</div>
          </div>
          {nearest.dest.description && (
            <p className="text-sm text-muted-foreground w-full mt-1 border-t border-border/50 pt-3">{nearest.dest.description}</p>
          )}
        </div>
      )}

      {userPos && !nearest && (
        <div className="mb-4 text-sm text-muted-foreground bg-muted/40 rounded-lg px-4 py-3">
          📍 Your location: {userPos.lat.toFixed(4)}°, {userPos.lng.toFixed(4)}°
        </div>
      )}

      <div className="flex gap-3 mb-4 flex-wrap">
        {[
          { label: "Low Risk", color: "#10b981" },
          { label: "Moderate Risk", color: "#f59e0b" },
          { label: "High Risk", color: "#f97316" },
          { label: "Extreme Risk", color: "#ef4444" },
          { label: "Your Location", color: "#3b82f6" },
        ].map((r) => (
          <div key={r.label} className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 rounded-full border-2 border-white shadow-sm" style={{ background: r.color }} />
            {r.label}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border overflow-hidden shadow-sm" style={{ height: "520px" }}>
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">Loading map…</div>
        ) : (
          <div ref={mapRef} style={{ height: "100%", width: "100%" }} />
        )}
      </div>

      <p className="text-xs text-muted-foreground mt-3 text-center">
        Click any pin to view details · Zoom in to explore India in detail · Score = safety rating out of 10
      </p>
    </div>
  );
}

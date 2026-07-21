import { Link, useLocation } from "wouter";
import { Shield, Map, AlertTriangle, FileText, Phone, Lightbulb, Menu, X, Globe, Bot, ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Shield },
  { href: "/destinations", label: "Destinations", icon: Map },
  { href: "/map", label: "Risk Map", icon: Globe },
  { href: "/alerts", label: "Alerts", icon: AlertTriangle },
  { href: "/incidents", label: "Incidents", icon: FileText },
  { href: "/emergency", label: "Emergency", icon: Phone },
  { href: "/tips", label: "Safety Tips", icon: Lightbulb },
  { href: "/checklist", label: "Checklist", icon: ClipboardCheck },
  { href: "/advisor", label: "AI Advisor", icon: Bot },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-primary text-primary-foreground">
        <div className="flex items-center gap-2 font-serif font-bold text-lg">
          <Shield className="w-5 h-5" />
          Consulate
        </div>
        <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-sidebar-accent" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:w-64 md:flex-shrink-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 hidden md:flex items-center gap-3 font-serif font-bold text-xl border-b border-sidebar-border/50 tracking-tight">
          <Shield className="w-6 h-6 text-accent" />
          Consulate
        </div>
        
        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          <div className="text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider mb-4 px-3">Navigation</div>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-sm transition-colors text-sm font-medium
                  ${isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}
                `}
              >
                <item.icon className={`w-4 h-4 ${isActive ? "text-accent" : "opacity-70"}`} />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* SOS quick access in sidebar */}
        <div className="px-3 pb-3">
          <div className="bg-red-600/10 border border-red-500/20 rounded-lg px-3 py-3 text-xs text-red-400">
            <div className="font-bold mb-1">🆘 Quick SOS</div>
            <div className="space-y-0.5 text-red-300/80">
              <div>Police: <strong className="text-red-200">100</strong></div>
              <div>Ambulance: <strong className="text-red-200">108</strong></div>
              <div>Women: <strong className="text-red-200">1091</strong></div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-sidebar-border/50 text-xs text-sidebar-foreground/50">
          Smart Tourist Safety System <br/>
          Secure & Verified
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 max-h-screen overflow-y-auto">
        <main className="flex-1 p-6 lg:p-12">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      
      {/* Mobile backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}

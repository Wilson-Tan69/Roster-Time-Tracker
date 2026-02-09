import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  CalendarRange, 
  Users, 
  MapPin, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Clock,
  PieChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <>{children}</>;

  const isAdmin = user.role === "admin" || user.role === "manager";

  const navItems = isAdmin ? [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: CalendarRange, label: "Roster", href: "/roster" },
    { icon: Users, label: "Staff", href: "/staff" },
    { icon: MapPin, label: "Sites", href: "/sites" },
    { icon: PieChart, label: "Payroll", href: "/payroll" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ] : [
    { icon: Clock, label: "Clock In", href: "/" },
    { icon: CalendarRange, label: "My Shifts", href: "/my-shifts" },
    { icon: Users, label: "Profile", href: "/profile" },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white p-4">
      <div className="flex items-center gap-3 px-2 py-6 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/20">
          W
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight">WTPS Roster</h1>
          <p className="text-xs text-slate-400 font-medium">Workforce Mgmt</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={`
              flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive 
                ? "bg-blue-600/20 text-blue-400 border border-blue-500/20 shadow-sm" 
                : "text-slate-400 hover:text-white hover:bg-white/5"}
            `}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 pt-4 mt-auto">
        <div className="flex items-center gap-3 px-2 mb-4">
          <Avatar className="h-9 w-9 border border-white/10">
            <AvatarFallback className="bg-slate-800 text-slate-200 text-xs">
              {user.fullName.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-slate-200">{user.fullName}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{user.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          onClick={() => logout()}
          className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-500/10 gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-black">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 border-r border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sticky top-0 z-20">
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm">W</div>
            WTPS
          </div>
          
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 border-r-0 w-72 bg-slate-900">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-2">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Settings, LogOut, PlusCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { logout, user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Clients", href: "/clients", icon: Users },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-card border-r border-border fixed left-0 top-0 z-50">
      <div className="flex h-16 items-center px-6 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold font-display text-lg">M</span>
          </div>
          <span className="font-display font-bold text-xl tracking-tight">MarketerAI</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <button
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                  {item.name}
                </button>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border pt-4 mt-auto">
          <div className="px-4 py-3 mb-2 rounded-xl bg-muted/50">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Agency
            </p>
            <p className="font-medium text-sm truncate">{user?.agencyName}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

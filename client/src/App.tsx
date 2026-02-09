import { useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import LayoutShell from "@/components/layout-shell";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import StaffDashboard from "@/pages/dashboard-staff";
import AdminDashboard from "@/pages/dashboard-admin";
import RosterPage from "@/pages/roster";
import StaffListPage from "@/pages/staff-list";
import SitesListPage from "@/pages/sites-list";

// Route guard wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRoles = [] 
}: { 
  component: React.ComponentType, 
  allowedRoles?: string[] 
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    } else if (!isLoading && user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
       // Redirect staff away from admin pages
       if (user.role === 'staff') {
         setLocation("/");
       }
    }
  }, [user, isLoading, setLocation, allowedRoles]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return null;
  }

  return (
    <LayoutShell>
      <Component />
    </LayoutShell>
  );
}

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      
      {/* Root route logic: Admin gets Dashboard, Staff gets Clock View */}
      <Route path="/">
        {() => (
          <ProtectedRoute 
            component={
              user?.role === 'admin' || user?.role === 'manager' 
                ? AdminDashboard 
                : StaffDashboard
            } 
          />
        )}
      </Route>

      {/* Admin Routes */}
      <Route path="/roster">
        <ProtectedRoute component={RosterPage} allowedRoles={['admin', 'manager']} />
      </Route>
      <Route path="/staff">
        <ProtectedRoute component={StaffListPage} allowedRoles={['admin', 'manager']} />
      </Route>
      <Route path="/sites">
        <ProtectedRoute component={SitesListPage} allowedRoles={['admin', 'manager']} />
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

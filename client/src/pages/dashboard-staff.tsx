import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useClock } from "@/hooks/use-clock";
import { useShifts } from "@/hooks/use-roster";
import { useSites } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, MapPin, AlertCircle, Loader2, CalendarCheck, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format } from "date-fns";

export default function StaffDashboard() {
  const { user } = useAuth();
  const { clockEvent, useHistory } = useClock();
  const { list: sitesQuery } = useSites();
  const historyQuery = useHistory(user?.id);
  
  const history = historyQuery.data;
  const sites = sitesQuery.data;
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  const [geoError, setGeoError] = useState<string | null>(null);

  // Determine current status based on last event
  const lastEvent = history?.[history.length - 1];
  const isClockedIn = lastEvent?.type === "clock_in";

  const handleClockAction = async () => {
    setGeoError(null);

    if (!selectedSiteId && !isClockedIn) {
      setGeoError("Please select a site first");
      return;
    }

    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser");
      return;
    }

    // Get location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        clockEvent.mutate({
          userId: user!.id,
          siteId: isClockedIn ? lastEvent!.siteId : parseInt(selectedSiteId),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          type: isClockedIn ? "clock_out" : "clock_in",
        });
      },
      (error) => {
        setGeoError(error.message || "Unable to retrieve your location");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  if (historyQuery.isLoading || sitesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">
          Hello, {user?.fullName.split(" ")[0]}
        </h1>
        <p className="text-slate-500">Ready for your shift?</p>
      </div>

      <Card className={`
        border-0 shadow-2xl relative overflow-hidden transition-all duration-500
        ${isClockedIn ? "bg-green-600 shadow-green-500/20" : "bg-white shadow-slate-200/50"}
      `}>
        {/* Decorative background blob */}
        <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl opacity-20 ${isClockedIn ? "bg-white" : "bg-blue-500"}`} />

        <CardContent className="pt-8 pb-8 px-6 flex flex-col items-center text-center">
          <div className={`
            w-32 h-32 rounded-full flex items-center justify-center mb-6 shadow-inner
            ${isClockedIn ? "bg-green-500 text-white" : "bg-slate-100 text-slate-400"}
          `}>
            <Clock className="w-12 h-12" />
          </div>

          <h2 className={`text-2xl font-bold mb-2 ${isClockedIn ? "text-white" : "text-slate-900"}`}>
            {isClockedIn ? "You are Clocked In" : "Currently Clocked Out"}
          </h2>
          
          <p className={`mb-8 ${isClockedIn ? "text-green-100" : "text-slate-500"}`}>
            {isClockedIn 
              ? `Started at ${new Date(lastEvent!.timestamp!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` 
              : "Select a site and clock in to start"}
          </p>

          {!isClockedIn && (
            <div className="w-full mb-6">
              <Select onValueChange={setSelectedSiteId} value={selectedSiteId}>
                <SelectTrigger className="h-12 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="Select Work Site" />
                </SelectTrigger>
                <SelectContent>
                  {sites?.map((site) => (
                    <SelectItem key={site.id} value={site.id.toString()}>
                      {site.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {geoError && (
            <Alert variant="destructive" className="mb-6 text-left text-sm bg-red-50 border-red-200 text-red-800">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Location Error</AlertTitle>
              <AlertDescription>{geoError}</AlertDescription>
            </Alert>
          )}

          <Button 
            size="lg" 
            onClick={handleClockAction}
            disabled={clockEvent.isPending || (!isClockedIn && !selectedSiteId)}
            className={`
              w-full h-14 text-lg font-bold rounded-xl shadow-lg transition-all transform active:scale-95
              ${isClockedIn 
                ? "bg-white text-green-700 hover:bg-green-50" 
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25"}
            `}
          >
            {clockEvent.isPending ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : isClockedIn ? (
              "Clock Out Now"
            ) : (
              "Clock In"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Upcoming Shifts Mini-List */}
      <div className="space-y-4">
        <h3 className="font-display font-semibold text-lg flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-blue-500" />
          Today's Schedule
        </h3>
        
        {/* Placeholder for shift data - normally would filter useShifts() */}
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 flex flex-col items-center justify-center text-blue-600">
            <span className="text-xs font-bold uppercase">{format(new Date(), 'MMM')}</span>
            <span className="text-lg font-bold">{format(new Date(), 'd')}</span>
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-slate-900">Pharmacy Assistant</h4>
            <div className="flex items-center text-sm text-slate-500 gap-2">
              <Clock className="w-3 h-3" /> 09:00 - 17:00
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
            Scheduled
          </div>
        </div>
      </div>
    </div>
  );
}

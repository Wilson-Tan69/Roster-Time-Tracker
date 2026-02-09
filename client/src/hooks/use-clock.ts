import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type clockInSchema } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type ClockEventInput = z.infer<typeof clockInSchema>;

export function useClock() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const clockEvent = useMutation({
    mutationFn: async (data: ClockEventInput) => {
      const res = await fetch(api.clock.event.path, {
        method: api.clock.event.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("You are not within the geofence radius of the site.");
        }
        const error = await res.json();
        throw new Error(error.message || "Failed to record clock event");
      }

      return api.clock.event.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.clock.history.path] });
      
      const title = data.type === "clock_in" ? "Clocked In" : "Clocked Out";
      const description = data.warning 
        ? `${title} successfully. Warning: ${data.warning}` 
        : `${title} successfully at ${new Date().toLocaleTimeString()}`;

      toast({
        title,
        description,
        variant: data.warning ? "destructive" : "default", // Use destructive for warning visibility
      });
    },
    onError: (err) => {
      toast({
        title: "Clock Action Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const useHistory = (userId?: number) => useQuery({
    queryKey: [api.clock.history.path, userId],
    queryFn: async () => {
      const url = userId 
        ? `${api.clock.history.path}?userId=${userId}` 
        : api.clock.history.path;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.clock.history.responses[200].parse(await res.json());
    },
    enabled: !!userId,
  });

  return { clockEvent, useHistory };
}

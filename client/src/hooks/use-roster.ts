import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type insertShiftSchema } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type CreateShiftInput = z.infer<typeof insertShiftSchema>;
type UpdateShiftInput = Partial<CreateShiftInput> & { id: number };

export function useShifts(params?: { siteId?: number; startDate?: string; endDate?: string }) {
  const queryKey = [api.shifts.list.path, params?.siteId, params?.startDate, params?.endDate].filter(Boolean);
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query string manually since we don't have a complex query builder
      const queryParams = new URLSearchParams();
      if (params?.siteId) queryParams.append("siteId", String(params.siteId));
      if (params?.startDate) queryParams.append("startDate", params.startDate);
      if (params?.endDate) queryParams.append("endDate", params.endDate);

      const url = `${api.shifts.list.path}?${queryParams.toString()}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch shifts");
      return api.shifts.list.responses[200].parse(await res.json());
    },
  });
}

export function useShiftMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createShift = useMutation({
    mutationFn: async (data: CreateShiftInput) => {
      // Ensure numeric types are actually numbers
      const payload = {
        ...data,
        userId: Number(data.userId),
        siteId: Number(data.siteId),
        startTime: new Date(data.startTime).toISOString(),
        endTime: new Date(data.endTime).toISOString(),
      };

      const res = await fetch(api.shifts.create.path, {
        method: api.shifts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create shift");
      return api.shifts.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shifts.list.path] });
      toast({ title: "Shift created", description: "The roster has been updated." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateShift = useMutation({
    mutationFn: async ({ id, ...updates }: UpdateShiftInput) => {
      const url = buildUrl(api.shifts.update.path, { id });
      const res = await fetch(url, {
        method: api.shifts.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) throw new Error("Failed to update shift");
      return api.shifts.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shifts.list.path] });
      toast({ title: "Shift updated" });
    },
  });

  const deleteShift = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.shifts.delete.path, { id });
      const res = await fetch(url, { method: api.shifts.delete.method });
      if (!res.ok) throw new Error("Failed to delete shift");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shifts.list.path] });
      toast({ title: "Shift removed" });
    },
  });

  return { createShift, updateShift, deleteShift };
}

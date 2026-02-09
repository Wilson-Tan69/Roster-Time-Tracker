import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type insertUserSchema, type insertSiteSchema } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useSites() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const list = useQuery({
    queryKey: [api.sites.list.path],
    queryFn: async () => {
      const res = await fetch(api.sites.list.path);
      if (!res.ok) throw new Error("Failed to fetch sites");
      return api.sites.list.responses[200].parse(await res.json());
    },
  });

  const create = useMutation({
    mutationFn: async (data: z.infer<typeof insertSiteSchema>) => {
      const res = await fetch(api.sites.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create site");
      return api.sites.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sites.list.path] });
      toast({ title: "Site Created", description: "New location added successfully." });
    },
  });

  return { list, create };
}

export function useUsers() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const list = useQuery({
    queryKey: [api.users.list.path],
    queryFn: async () => {
      const res = await fetch(api.users.list.path);
      if (!res.ok) throw new Error("Failed to fetch users");
      return api.users.list.responses[200].parse(await res.json());
    },
  });

  const create = useMutation({
    mutationFn: async (data: z.infer<typeof insertUserSchema>) => {
      const res = await fetch(api.users.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create user");
      return api.users.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.users.list.path] });
      toast({ title: "User Created", description: "Staff member added to the system." });
    },
  });

  return { list, create };
}

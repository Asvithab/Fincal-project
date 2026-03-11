import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

// GET /api/goals
export function useSavedGoals() {
  return useQuery({
    queryKey: [api.savedGoals.list.path],
    queryFn: async () => {
      const res = await fetch(api.savedGoals.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch saved goals");
      const data = await res.json();
      return parseWithLogging(api.savedGoals.list.responses[200], data, "savedGoals.list");
    },
  });
}

// POST /api/goals
export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: z.infer<typeof api.savedGoals.create.input>) => {
      const validated = api.savedGoals.create.input.parse(input);
      const res = await fetch(api.savedGoals.create.path, {
        method: api.savedGoals.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save goal");
      const data = await res.json();
      return parseWithLogging(api.savedGoals.create.responses[201], data, "savedGoals.create");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.savedGoals.list.path] });
    },
  });
}

// DELETE /api/goals/:id
export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.savedGoals.delete.path, { id });
      const res = await fetch(url, {
        method: api.savedGoals.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete goal");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.savedGoals.list.path] });
    },
  });
}

// POST /api/calculate
export function useCalculate() {
  return useMutation({
    mutationFn: async (input: z.infer<typeof api.calculator.calculate.input>) => {
      const validated = api.calculator.calculate.input.parse(input);
      const res = await fetch(api.calculator.calculate.path, {
        method: api.calculator.calculate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to calculate projection");
      const data = await res.json();
      return parseWithLogging(api.calculator.calculate.responses[200], data, "calculator.calculate");
    },
  });
}

import { z } from "zod";

export const calculateGoalInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Goal name is required"),
  currentCost: z.coerce.number().positive("Cost must be positive"),
  years: z.coerce.number().positive("Years must be positive"),
  inflationRate: z.coerce.number().min(0, "Inflation rate cannot be negative"),
  returnRate: z.coerce.number().min(0, "Return rate cannot be negative"),
});

export const calculateInputSchema = z.object({
  goals: z.array(calculateGoalInputSchema),
});

export const goalYearlyDataSchema = z.object({
  year: z.number(),
  investedAmount: z.number(),
  futureValue: z.number(),
});

export const calculateGoalResultSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  futureValue: z.number(),
  requiredSIP: z.number(),
  yearlyData: z.array(goalYearlyDataSchema),
});

export const calculateOutputSchema = z.object({
  results: z.array(calculateGoalResultSchema),
});

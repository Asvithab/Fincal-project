import { pgTable, text, serial, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  currentCost: real("current_cost").notNull(),
  years: integer("years").notNull(),
  inflationRate: real("inflation_rate").notNull(),
  returnRate: real("return_rate").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertGoalSchema = createInsertSchema(goals).omit({ id: true, createdAt: true });

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

// === CALCULATOR SCHEMAS ===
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

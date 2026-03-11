import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  try {
    const existingGoals = await storage.getGoals();
    if (existingGoals.length === 0) {
      await storage.createGoal({
        name: "Retirement Fund",
        currentCost: 1000000,
        years: 20,
        inflationRate: 6,
        returnRate: 12
      });
      await storage.createGoal({
        name: "Dream Car",
        currentCost: 50000,
        years: 5,
        inflationRate: 5,
        returnRate: 10
      });
      await storage.createGoal({
        name: "Child's Education",
        currentCost: 200000,
        years: 15,
        inflationRate: 8,
        returnRate: 12
      });
    }
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed the DB asynchronously
  seedDatabase().catch(console.error);

  app.post(api.calculator.calculate.path, async (req, res) => {
    try {
      const input = api.calculator.calculate.input.parse(req.body);
      
      const results = input.goals.map(goal => {
        const i = goal.inflationRate / 100;
        const R = goal.returnRate / 100;
        const r = R / 12;
        const n = goal.years * 12;
        
        // Step 1: Inflate Goal Value
        const futureValue = goal.currentCost * Math.pow(1 + i, goal.years);
        
        // Step 2: Calculate Required Monthly SIP
        let requiredSIP = 0;
        if (r === 0) {
          requiredSIP = futureValue / n;
        } else {
          // Standard SIP formula (investment at start of month)
          requiredSIP = (futureValue * r) / ((Math.pow(1 + r, n) - 1) * (1 + r));
        }
        
        // Generate yearly data for chart
        const yearlyData = [];
        for (let year = 0; year <= goal.years; year++) {
          const months = year * 12;
          let investedAmount = requiredSIP * months;
          let currentFV = 0;
          if (r === 0) {
            currentFV = investedAmount;
          } else {
            currentFV = requiredSIP * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
          }
          yearlyData.push({
            year,
            investedAmount: year === 0 ? 0 : investedAmount,
            futureValue: year === 0 ? 0 : currentFV
          });
        }
        
        return {
          id: goal.id || Math.random().toString(36).substring(7),
          name: goal.name,
          futureValue,
          requiredSIP,
          yearlyData
        };
      });
      
      res.json({ results });
      
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.savedGoals.list.path, async (req, res) => {
    const goals = await storage.getGoals();
    res.json(goals);
  });

  app.post(api.savedGoals.create.path, async (req, res) => {
    try {
      const input = api.savedGoals.create.input.parse(req.body);
      const goal = await storage.createGoal(input);
      res.status(201).json(goal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.savedGoals.delete.path, async (req, res) => {
    await storage.deleteGoal(Number(req.params.id));
    res.status(204).end();
  });

  return httpServer;
}

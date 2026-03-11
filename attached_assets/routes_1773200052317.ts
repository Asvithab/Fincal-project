import type { Express } from "express";
import { createServer, type Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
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

  return httpServer;
}

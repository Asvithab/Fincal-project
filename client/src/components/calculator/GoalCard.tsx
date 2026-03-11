import { motion } from "framer-motion";
import { X, TrendingUp, AlertCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatCurrency } from "@/lib/utils";
import type { CalculateGoalResultSchema } from "@shared/routes";
import { z } from "zod";

type Result = z.infer<typeof calculateGoalResultSchema>;

interface GoalCardProps {
  result: Result;
  onRemove: () => void;
}

export function GoalCard({ result, onRemove }: GoalCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
    >
      <GlassCard className="relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onRemove}
            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">{result.name}</h3>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-end pb-4 border-b border-white/10">
            <div>
              <p className="text-sm text-white/50 mb-1">Target Future Value</p>
              <p className="text-2xl font-mono text-white tracking-tight">
                {formatCurrency(result.futureValue)}
              </p>
            </div>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-accent-foreground/80 mb-1">Required Monthly SIP</p>
              <p className="text-xl font-mono text-accent font-bold">
                {formatCurrency(result.requiredSIP)}
                <span className="text-sm text-accent/60 font-normal">/mo</span>
              </p>
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

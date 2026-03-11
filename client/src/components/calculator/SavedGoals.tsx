import { motion } from "framer-motion";
import { Plus, Trash2, Database } from "lucide-react";
import { useSavedGoals, useDeleteGoal } from "@/hooks/use-goals";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";
import type { Goal } from "@shared/schema";

interface SavedGoalsProps {
  onAdd: (goal: Goal) => void;
  activeIds: (string | number)[];
}

export function SavedGoals({ onAdd, activeIds }: SavedGoalsProps) {
  const { data: savedGoals, isLoading } = useSavedGoals();
  const deleteMutation = useDeleteGoal();

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!savedGoals?.length) {
    return null; // Don't show the section if nothing is saved
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 px-2">
        <Database className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold text-white">Database Library</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savedGoals.map((goal) => {
          const isActive = activeIds.includes(goal.id);
          
          return (
            <GlassCard key={goal.id} className="flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white">{goal.name}</h3>
                  <p className="text-white/50 text-sm mt-1">Saved Goal</p>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(goal.id)}
                  disabled={deleteMutation.isPending}
                  className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-full transition-colors"
                  title="Delete from database"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 mt-auto">
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <p className="text-xs text-white/50 mb-1">Today's Cost</p>
                  <p className="font-mono text-white font-medium">{formatCurrency(goal.currentCost)}</p>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <p className="text-xs text-white/50 mb-1">Timeline</p>
                  <p className="font-mono text-white font-medium">{goal.years} Years</p>
                </div>
              </div>

              <Button
                variant={isActive ? "outline" : "primary"}
                className="w-full"
                onClick={() => !isActive && onAdd(goal)}
                disabled={isActive}
              >
                {isActive ? (
                  "Currently in Projection"
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" /> Add to Projection
                  </>
                )}
              </Button>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

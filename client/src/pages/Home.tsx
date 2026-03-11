import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PlusCircle, Calculator, Rocket, Target } from "lucide-react";
import { GoalWizard } from "@/components/calculator/GoalWizard";
import { UnifiedChart } from "@/components/calculator/UnifiedChart";
import { GoalCard } from "@/components/calculator/GoalCard";
import { SavedGoals } from "@/components/calculator/SavedGoals";
import { Button } from "@/components/ui/Button";
import { useCalculate, useCreateGoal } from "@/hooks/use-goals";
import { calculateGoalInputSchema } from "@shared/routes";
import { z } from "zod";
import type { Goal } from "@shared/schema";

type GoalInput = z.infer<typeof calculateGoalInputSchema>;

export default function Home() {
  const [activeGoals, setActiveGoals] = useState<GoalInput[]>([]);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const calculateMutation = useCalculate();
  const createDbGoalMutation = useCreateGoal();

  // Run calculation whenever active goals change
  useEffect(() => {
    if (activeGoals.length > 0) {
      calculateMutation.mutate({ goals: activeGoals });
    }
  }, [activeGoals]);

  const handleWizardComplete = async (goal: GoalInput, saveToDb: boolean) => {
    const newId = `temp-${Date.now()}`;
    const newGoal = { ...goal, id: newId };
    
    // Add to active view
    setActiveGoals((prev) => [...prev, newGoal]);
    setIsWizardOpen(false);

    // Save to DB if requested
    if (saveToDb) {
      createDbGoalMutation.mutate({
        name: newGoal.name,
        currentCost: newGoal.currentCost,
        years: newGoal.years,
        inflationRate: newGoal.inflationRate,
        returnRate: newGoal.returnRate,
      });
    }
  };

  const handleAddFromDb = (dbGoal: Goal) => {
    const newGoal: GoalInput = {
      id: dbGoal.id.toString(), // Ensure string ID for calculation matching
      name: dbGoal.name,
      currentCost: dbGoal.currentCost,
      years: dbGoal.years,
      inflationRate: dbGoal.inflationRate,
      returnRate: dbGoal.returnRate,
    };
    setActiveGoals((prev) => [...prev, newGoal]);
  };

  const removeGoal = (idToRemove: string) => {
    setActiveGoals((prev) => prev.filter((g) => g.id !== idToRemove));
  };

  return (
    <div className="min-h-screen pt-12 pb-24 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
            <Calculator className="w-4 h-4" />
            V2 Intelligence Engine
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gradient leading-tight">
            Wealth Projection <br/> Studio.
          </h1>
          <p className="mt-4 text-white/60 text-lg max-w-xl">
            Design your future. Model inflation, compound interest, and required monthly SIPs across multiple life goals simultaneously.
          </p>
        </div>
        <Button 
          variant="primary" 
          size="lg"
          onClick={() => setIsWizardOpen(true)}
          className="shrink-0 group"
        >
          <PlusCircle className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          Create New Goal
        </Button>
      </motion.header>

      {/* Main Grid Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        
        {/* Left Column: Active Goals List */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Rocket className="w-5 h-5 text-primary" />
              Active Goals
            </h2>
            <span className="bg-white/10 text-white/80 text-sm px-3 py-1 rounded-full">
              {activeGoals.length}
            </span>
          </div>

          <div className="space-y-4 relative min-h-[200px]">
            <AnimatePresence mode="popLayout">
              {activeGoals.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-white/10 rounded-2xl"
                >
                  <Target className="w-12 h-12 text-white/20 mb-4" />
                  <p className="text-white/50">No goals added to projection yet.</p>
                  <button 
                    onClick={() => setIsWizardOpen(true)}
                    className="mt-4 text-primary hover:text-primary/80 font-medium transition-colors"
                  >
                    Start your first goal &rarr;
                  </button>
                </motion.div>
              ) : (
                calculateMutation.data?.results.map((result) => (
                  <GoalCard 
                    key={result.id} 
                    result={result} 
                    onRemove={() => result.id && removeGoal(result.id)} 
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Chart */}
        <div className="lg:col-span-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="h-full"
          >
            <UnifiedChart results={calculateMutation.data?.results || []} />
          </motion.div>
        </div>
      </div>

      {/* Bottom Section: DB Saved Goals */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="pt-12 border-t border-white/10"
      >
        <SavedGoals 
          onAdd={handleAddFromDb}
          activeIds={activeGoals.map(g => g.id!).filter(Boolean)} 
        />
      </motion.div>

      {/* Wizard Modal */}
      <GoalWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onComplete={handleWizardComplete}
      />
    </div>
  );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { X, ArrowRight, ArrowLeft, Target, DollarSign, Calendar, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { z } from "zod";
import { calculateGoalInputSchema } from "@shared/routes";

type GoalDraft = Partial<z.infer<typeof calculateGoalInputSchema>>;

interface GoalWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (goal: z.infer<typeof calculateGoalInputSchema>, saveToDb: boolean) => void;
}

export function GoalWizard({ isOpen, onClose, onComplete }: GoalWizardProps) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<GoalDraft>({
    inflationRate: 6,
    returnRate: 12,
  });
  const [saveToDb, setSaveToDb] = useState(false);

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleComplete = () => {
    try {
      const valid = calculateGoalInputSchema.parse(draft);
      onComplete(valid, saveToDb);
      setTimeout(() => {
        setStep(1);
        setDraft({ inflationRate: 6, returnRate: 12 });
        setSaveToDb(false);
      }, 300);
    } catch (err) {
      console.error(err);
      // In a real app we'd show field-level errors
    }
  };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir < 0 ? 50 : -50, opacity: 0 }),
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%]"
              >
                <GlassCard className="border-white/20 p-0 overflow-hidden flex flex-col">
                  {/* Header */}
                  <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <Dialog.Title className="text-2xl font-bold text-gradient">
                        Create New Goal
                      </Dialog.Title>
                      <Dialog.Description className="text-muted-foreground mt-1">
                        Step {step} of 4
                      </Dialog.Description>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-1 bg-white/5 w-full">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-accent"
                      initial={{ width: "25%" }}
                      animate={{ width: `${(step / 4) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>

                  {/* Form Content */}
                  <div className="p-8 relative min-h-[320px] flex flex-col justify-center">
                    <AnimatePresence mode="wait" custom={step}>
                      {step === 1 && (
                        <motion.div
                          key="step1"
                          custom={1}
                          variants={variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          className="space-y-6"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-4">
                            <Target className="w-6 h-6" />
                          </div>
                          <h3 className="text-xl font-medium text-white">What are you saving for?</h3>
                          <input
                            autoFocus
                            type="text"
                            placeholder="e.g. Dream Home, Retirement"
                            className="glass-input w-full text-xl py-4"
                            value={draft.name || ""}
                            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                            onKeyDown={(e) => e.key === "Enter" && draft.name && nextStep()}
                          />
                        </motion.div>
                      )}

                      {step === 2 && (
                        <motion.div
                          key="step2"
                          custom={1}
                          variants={variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          className="space-y-6"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent mb-4">
                            <DollarSign className="w-6 h-6" />
                          </div>
                          <h3 className="text-xl font-medium text-white">What is its current cost?</h3>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-white/50">$</span>
                            <input
                              autoFocus
                              type="number"
                              placeholder="0.00"
                              className="glass-input w-full pl-10 text-2xl py-4 font-mono"
                              value={draft.currentCost || ""}
                              onChange={(e) => setDraft({ ...draft, currentCost: Number(e.target.value) })}
                              onKeyDown={(e) => e.key === "Enter" && draft.currentCost && nextStep()}
                            />
                          </div>
                        </motion.div>
                      )}

                      {step === 3 && (
                        <motion.div
                          key="step3"
                          custom={1}
                          variants={variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          className="space-y-6"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-400 mb-4">
                            <Calendar className="w-6 h-6" />
                          </div>
                          <h3 className="text-xl font-medium text-white">When do you need it?</h3>
                          <div className="relative">
                            <input
                              autoFocus
                              type="number"
                              placeholder="Years from now"
                              className="glass-input w-full pr-24 text-2xl py-4 font-mono"
                              value={draft.years || ""}
                              onChange={(e) => setDraft({ ...draft, years: Number(e.target.value) })}
                              onKeyDown={(e) => e.key === "Enter" && draft.years && nextStep()}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 font-medium">
                              Years
                            </span>
                          </div>
                        </motion.div>
                      )}

                      {step === 4 && (
                        <motion.div
                          key="step4"
                          custom={1}
                          variants={variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          className="space-y-6"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <h3 className="text-xl font-medium text-white">Market Assumptions</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm text-white/60 mb-2 block">Expected Return (%)</label>
                              <input
                                type="number"
                                className="glass-input w-full font-mono"
                                value={draft.returnRate || ""}
                                onChange={(e) => setDraft({ ...draft, returnRate: Number(e.target.value) })}
                              />
                            </div>
                            <div>
                              <label className="text-sm text-white/60 mb-2 block">Inflation Rate (%)</label>
                              <input
                                type="number"
                                className="glass-input w-full font-mono"
                                value={draft.inflationRate || ""}
                                onChange={(e) => setDraft({ ...draft, inflationRate: Number(e.target.value) })}
                              />
                            </div>
                          </div>
                          
                          <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                            <input 
                              type="checkbox" 
                              id="saveToDb"
                              checked={saveToDb}
                              onChange={(e) => setSaveToDb(e.target.checked)}
                              className="w-5 h-5 rounded border-white/20 bg-transparent text-primary focus:ring-primary focus:ring-offset-background"
                            />
                            <label htmlFor="saveToDb" className="text-sm text-white/80 cursor-pointer select-none">
                              Save this to my goals database
                            </label>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Footer Actions */}
                  <div className="p-6 bg-black/20 border-t border-white/5 flex items-center justify-between">
                    <Button
                      variant="ghost"
                      onClick={prevStep}
                      disabled={step === 1}
                      className={step === 1 ? "opacity-0" : ""}
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" /> Back
                    </Button>

                    {step < 4 ? (
                      <Button onClick={nextStep} variant="primary">
                        Next <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    ) : (
                      <Button onClick={handleComplete} variant="accent">
                        Complete Goal <Target className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

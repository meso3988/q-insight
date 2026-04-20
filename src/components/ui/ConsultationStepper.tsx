'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface Step {
  id: number;
  title: string;
  description?: string;
}

interface ConsultationStepperProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function ConsultationStepper({
  steps,
  currentStep,
  onStepClick,
}: ConsultationStepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10 light:bg-slate-100" />
        <motion.div
          className="absolute top-5 left-0 h-0.5 bg-gradient-to-r from-cyan-500 to-teal-500 light:from-cyan-400 light:to-teal-400"
          initial={{ width: '0%' }}
          animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
        
        {steps.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isClickable = onStepClick && step.id <= currentStep;

          return (
            <div
              key={step.id}
              className={cn(
                'relative z-10 flex flex-col items-center',
                isClickable && 'cursor-pointer'
              )}
              onClick={() => isClickable && onStepClick(step.id)}
            >
              <motion.div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                  isCompleted && 'bg-gradient-to-r from-cyan-500 to-teal-500 border-transparent shadow-sm',
                  isCurrent && 'bg-white/10 border-cyan-500 shadow-glow-sm light:bg-white light:border-cyan-500 light:shadow-sm',
                  !isCompleted && !isCurrent && 'bg-white/5 border-white/20 light:bg-slate-50 light:border-slate-200'
                )}
                whileHover={isClickable ? { scale: 1.1 } : {}}
                whileTap={isClickable ? { scale: 0.95 } : {}}
              >
                {isCompleted ? (
                  <Check size={18} className="text-white" />
                ) : (
                  <span className={cn(
                    'text-sm font-bold',
                    isCurrent ? 'text-cyan-400 light:text-cyan-600' : 'text-white/40 light:text-slate-400'
                  )}>
                    {step.id}
                  </span>
                )}
              </motion.div>
              
              <div className="mt-3 text-center">
                <p className={cn(
                  'text-sm font-bold',
                  isCurrent ? 'text-white light:text-slate-800' : isCompleted ? 'text-white/70 light:text-slate-600' : 'text-white/40 light:text-slate-400'
                )}>
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-xs text-white/40 light:text-slate-400 mt-0.5 max-w-[100px]">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

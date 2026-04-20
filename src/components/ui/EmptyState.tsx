'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { LucideIcon, Inbox } from 'lucide-react';
import { GlowButton } from './GlowButton';

import { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      className={cn(
        "flex flex-col items-center justify-center",
        "rounded-3xl border-2 border-dashed p-12 text-center",
        "bg-white/[0.02] border-white/10",
        "transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)",
        "light:bg-white light:border-slate-200/60 light:shadow-premium-lg",
        className
      )}

      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 light:bg-indigo-50 flex items-center justify-center mb-8 shadow-inner transition-all duration-500 group-hover:scale-110">
        <Icon size={48} strokeWidth={1.5} className="text-indigo-400 light:text-indigo-500" />
      </div>
      
      <h3 className="text-2xl font-bold text-white light:text-slate-900 mb-3 tracking-tight">{title}</h3>
      
      {description && (
        <p className="text-white/50 light:text-slate-600 max-w-md mb-10 text-lg font-medium leading-relaxed">{description}</p>
      )}

      
      {action ? action : (actionLabel && onAction && (
        <GlowButton onClick={onAction} variant="secondary" size="lg">
          {actionLabel}
        </GlowButton>
      ))}
    </motion.div>
  );
}

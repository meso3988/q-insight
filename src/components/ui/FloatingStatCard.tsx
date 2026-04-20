'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface FloatingStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  color?: 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan';
  className?: string;
}


const colorStyles = {
  indigo: 'from-indigo-500/20 to-indigo-500/5 border-indigo-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
  violet: 'from-violet-500/20 to-violet-500/5 border-violet-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
  emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
  rose: 'from-rose-500/20 to-rose-500/5 border-rose-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
  amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
  cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 light:from-white light:to-white light:border-slate-200/60 light:shadow-premium',
};

const iconColorStyles = {
  indigo: 'text-indigo-400 bg-indigo-500/20 light:text-indigo-600 light:bg-indigo-50',
  violet: 'text-violet-400 bg-violet-500/20 light:text-violet-600 light:bg-violet-50',
  emerald: 'text-emerald-400 bg-emerald-500/20 light:text-emerald-600 light:bg-emerald-50',
  rose: 'text-rose-400 bg-rose-500/20 light:text-rose-600 light:bg-rose-50',
  amber: 'text-amber-400 bg-amber-500/20 light:text-amber-600 light:bg-amber-50',
  cyan: 'text-cyan-400 bg-cyan-500/20 light:text-cyan-600 light:bg-cyan-50',
};


export function FloatingStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'cyan',
  className,
}: FloatingStatCardProps) {

  return (
    <motion.div
      className={cn(
        "group relative rounded-2xl overflow-hidden p-4 md:p-6",
        "w-full",
        "transition-all duration-500 ease-in-out",
        "bg-gradient-to-br from-surface-card to-surface-dark/50",
        "border border-glass-light/30 group-hover:border-indigo-500/30",
        "light:bg-white light:border-slate-200/60 light:shadow-premium light:hover:shadow-premium-lg transition-all duration-300",
        "hover:translate-y-[-6px]",
        colorStyles[color],
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >

      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/60 light:text-slate-500 mb-1 font-medium">{title}</p>
          <div className="text-xl md:text-2xl font-bold text-white light:text-slate-900 group-hover:scale-110 transition-transform duration-300 origin-right">
            {value}
          </div>
          {subtitle && (
            <p className="text-xs text-white/40 light:text-slate-400 mt-1 font-medium">{subtitle}</p>
          )}

          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-sm font-bold',
              trend.isPositive ? 'text-emerald-400 light:text-emerald-600' : 'text-rose-400 light:text-rose-600'
            )}>
              <span>{trend.isPositive ? '↑' : '↓'}</span>
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          'w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm transition-colors',
          iconColorStyles[color]
        )}>
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}

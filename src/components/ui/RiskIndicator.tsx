'use client';

import { cn } from '@/lib/utils';
import { RiskLevel } from '@/types';
import { AlertTriangle, AlertCircle, Info, XCircle } from 'lucide-react';

interface RiskIndicatorProps {
  level: RiskLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const riskConfig = {
  low: {
    icon: Info,
    bg: 'bg-emerald-500/20 light:bg-emerald-50/50',
    border: 'border-emerald-500/30 light:border-emerald-200/50',
    text: 'text-emerald-400 light:text-emerald-700',
    label: 'منخفض',
    glow: 'shadow-[0_0_15px_rgba(52,211,153,0.3)] light:shadow-sm',
  },
  medium: {
    icon: AlertCircle,
    bg: 'bg-amber-500/20 light:bg-amber-50/50',
    border: 'border-amber-500/30 light:border-amber-200/50',
    text: 'text-amber-400 light:text-amber-700',
    label: 'متوسط',
    glow: 'shadow-[0_0_15px_rgba(251,191,36,0.3)] light:shadow-sm',
  },
  high: {
    icon: AlertTriangle,
    bg: 'bg-orange-500/20 light:bg-orange-50/50',
    border: 'border-orange-500/30 light:border-orange-200/50',
    text: 'text-orange-400 light:text-orange-700',
    label: 'عالي',
    glow: 'shadow-[0_0_15px_rgba(249,115,22,0.3)] light:shadow-sm',
  },
  critical: {
    icon: XCircle,
    bg: 'bg-rose-500/20 light:bg-rose-50/50',
    border: 'border-rose-500/30 light:border-rose-200/50',
    text: 'text-rose-400 light:text-rose-700',
    label: 'حرج',
    glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)] light:shadow-sm',
  },

};

const sizeStyles = {
  sm: { icon: 14, padding: 'p-1.5', text: 'text-xs' },
  md: { icon: 18, padding: 'p-2', text: 'text-sm' },
  lg: { icon: 24, padding: 'p-3', text: 'text-base' },
};

export function RiskIndicator({ level, showLabel = true, size = 'md', className }: RiskIndicatorProps) {
  const config = riskConfig[level];
  const sizeConfig = sizeStyles[size];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center",
        "transition-all duration-300 ease-in-out",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-xl transition-all duration-300",
          sizeConfig.padding,
          config.bg,
          config.border,
          "border",
          config.glow,
          "light:bg-white light:border-slate-200/60 light:shadow-premium"
        )}
      >
        <Icon
          size={sizeConfig.icon}
          className={cn(config.text, "transition-transform duration-300 group-hover:scale-110")}
        />
      </div>
      {showLabel && (
        <span className={cn(
          'font-bold mr-3 tracking-wide',
          config.text,
          sizeConfig.text,
          "light:text-slate-700"
        )}>
          {config.label}
        </span>
      )}

    </div>
  );
}

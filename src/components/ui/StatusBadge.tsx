'use client';

import { cn } from '@/lib/utils';
import { ConsultationStatus, RiskLevel } from '@/types';

interface StatusBadgeProps {
  status?: ConsultationStatus;
  risk?: RiskLevel;
  size?: 'sm' | 'md';
}

const statusStyles: Record<ConsultationStatus, { bg: string; text: string; label: string }> = {
  draft: { 
    bg: 'bg-gray-500/10 border-gray-500/20 light:bg-slate-50 light:border-slate-200', 
    text: 'text-gray-400 light:text-slate-500', 
    label: 'مسودة' 
  },
  submitted: { 
    bg: 'bg-indigo-500/10 border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100', 
    text: 'text-indigo-400 light:text-indigo-600', 
    label: 'مُرسل' 
  },
  in_review: { 
    bg: 'bg-amber-500/10 border-amber-500/20 light:bg-amber-50 light:border-amber-100', 
    text: 'text-amber-400 light:text-amber-600', 
    label: 'قيد المراجعة' 
  },
  ai_processed: { 
    bg: 'bg-violet-500/10 border-violet-500/20 light:bg-violet-50 light:border-violet-100', 
    text: 'text-violet-400 light:text-violet-600', 
    label: 'تمت المعالجة' 
  },
  approved: { 
    bg: 'bg-emerald-500/10 border-emerald-500/20 light:bg-emerald-50 light:border-emerald-100', 
    text: 'text-emerald-400 light:text-emerald-600', 
    label: 'معتمد' 
  },
  returned: { 
    bg: 'bg-orange-500/10 border-orange-500/20 light:bg-orange-50 light:border-orange-100', 
    text: 'text-orange-400 light:text-orange-600', 
    label: 'مُعاد' 
  },
  closed: { 
    bg: 'bg-gray-500/10 border-gray-500/20 light:bg-slate-100 light:border-slate-200', 
    text: 'text-gray-400 light:text-slate-500', 
    label: 'مغلق' 
  },
};

const riskStyles: Record<RiskLevel, { bg: string; text: string; label: string }> = {
  low: { 
    bg: 'bg-emerald-500/10 border-emerald-500/20 light:bg-emerald-50 light:border-emerald-100', 
    text: 'text-emerald-400 light:text-emerald-600', 
    label: 'منخفض' 
  },
  medium: { 
    bg: 'bg-amber-500/10 border-amber-500/20 light:bg-amber-50 light:border-amber-100', 
    text: 'text-amber-400 light:text-amber-600', 
    label: 'متوسط' 
  },
  high: { 
    bg: 'bg-orange-500/10 border-orange-500/20 light:bg-orange-50 light:border-orange-100', 
    text: 'text-orange-400 light:text-orange-600', 
    label: 'عالي' 
  },
  critical: { 
    bg: 'bg-rose-500/10 border-rose-500/20 light:bg-rose-50 light:border-rose-100', 
    text: 'text-rose-400 light:text-rose-600', 
    label: 'حرج' 
  },
};


export function StatusBadge({ status, risk, size = 'md' }: StatusBadgeProps) {
  const styles = status ? statusStyles[status] : risk ? riskStyles[risk] : null;
  
  if (!styles) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-bold border',
        styles.bg,
        styles.text,
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs',
        'transition-all duration-300'
      )}
    >
      <span className={cn(
        'rounded-full',
        size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5',
        styles.text.includes('light:') ? styles.text.split(' ').find(s => s.startsWith('light:text-'))?.replace('light:text-', 'light:bg-') : styles.text.replace('text-', 'bg-'),
        styles.text.split(' ').find(s => !s.startsWith('light:'))?.replace('text-', 'bg-')
      )} />
      {styles.label}
    </span>
  );
}

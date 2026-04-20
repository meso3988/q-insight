'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { Award, FileText, Users, Shield, AlertTriangle, Scroll, FileCheck, LucideIcon } from 'lucide-react';

interface PathwayCrystalCardProps {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  icon: string;
  color: 'indigo' | 'violet' | 'emerald' | 'rose' | 'cyan' | 'amber' | 'blue';
  selected?: boolean;
  onClick?: () => void;
}


const iconMap: Record<string, LucideIcon> = {
  Award,
  FileText,
  Users,
  Shield,
  AlertTriangle,
  Scroll,
  FileCheck,
};

const colorStyles = {
  indigo: {
    border: 'border-indigo-500/30 light:border-indigo-200',
    glow: 'shadow-[0_0_30px_rgba(79,70,229,0.3)] light:shadow-[0_8px_30px_rgba(79,70,229,0.1)]',
    bg: 'from-indigo-500/20 to-indigo-500/5 light:from-indigo-50 light:to-white',
    icon: 'text-indigo-400 light:text-indigo-600',
    selectedBorder: 'border-indigo-400 light:border-indigo-500',
  },
  blue: {
    border: 'border-blue-500/30 light:border-blue-200',
    glow: 'shadow-[0_0_30px_rgba(59,130,246,0.3)] light:shadow-[0_8px_30px_rgba(59,130,246,0.1)]',
    bg: 'from-blue-500/20 to-blue-500/5 light:from-blue-50 light:to-white',
    icon: 'text-blue-400 light:text-blue-600',
    selectedBorder: 'border-blue-400 light:border-blue-500',
  },
  cyan: {
    border: 'border-cyan-500/30 light:border-cyan-200',
    glow: 'shadow-[0_0_30px_rgba(34,211,238,0.3)] light:shadow-[0_8px_30px_rgba(6,182,212,0.1)]',
    bg: 'from-cyan-500/20 to-cyan-500/5 light:from-cyan-50 light:to-white',
    icon: 'text-cyan-400 light:text-cyan-600',
    selectedBorder: 'border-cyan-400 light:border-cyan-500',
  },

  violet: {
    border: 'border-violet-500/30 light:border-violet-200',
    glow: 'shadow-[0_0_30px_rgba(139,92,246,0.3)] light:shadow-[0_8px_30px_rgba(139,92,246,0.1)]',
    bg: 'from-violet-500/20 to-violet-500/5 light:from-violet-50 light:to-white',
    icon: 'text-violet-400 light:text-violet-600',
    selectedBorder: 'border-violet-400 light:border-violet-500',
  },
  emerald: {
    border: 'border-emerald-500/30 light:border-emerald-200',
    glow: 'shadow-[0_0_30px_rgba(52,211,153,0.3)] light:shadow-[0_8px_30px_rgba(16,185,129,0.1)]',
    bg: 'from-emerald-500/20 to-emerald-500/5 light:from-emerald-50 light:to-white',
    icon: 'text-emerald-400 light:text-emerald-600',
    selectedBorder: 'border-emerald-400 light:border-emerald-500',
  },
  rose: {
    border: 'border-rose-500/30 light:border-rose-200',
    glow: 'shadow-[0_0_30px_rgba(244,63,94,0.3)] light:shadow-[0_8px_30px_rgba(244,63,94,0.1)]',
    bg: 'from-rose-500/20 to-rose-500/5 light:from-rose-50 light:to-white',
    icon: 'text-rose-400 light:text-rose-600',
    selectedBorder: 'border-rose-400 light:border-rose-500',
  },
  amber: {
    border: 'border-amber-500/30 light:border-amber-200',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.3)] light:shadow-[0_8px_30px_rgba(245,158,11,0.1)]',
    bg: 'from-amber-500/20 to-amber-500/5 light:from-amber-50 light:to-white',
    icon: 'text-amber-400 light:text-amber-600',
    selectedBorder: 'border-amber-400 light:border-amber-500',
  },
};

export function PathwayCrystalCard({
  id,
  nameAr,
  nameEn,
  descriptionAr,
  icon,
  color,
  selected = false,
  onClick,
}: PathwayCrystalCardProps) {
  const IconComponent = iconMap[icon] || Award;
  const styles = colorStyles[color];

  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'relative w-full text-right p-6 rounded-3xl',
        'bg-white/5 backdrop-blur-xl border-2 transition-all duration-500',
        'light:bg-white light:backdrop-blur-none',
        'hover:translate-y-[-4px]',
        selected ? [styles.selectedBorder, styles.glow] : [styles.border, 'hover:' + styles.glow]
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={cn(
        'absolute inset-0 rounded-3xl bg-gradient-to-br opacity-50 transition-opacity duration-500',
        styles.bg,
        selected ? 'opacity-100' : 'group-hover:opacity-80'
      )} />
      
      <div className="relative z-10">
        <div className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300',
          'bg-white/10 backdrop-blur-sm light:bg-white light:shadow-sm light:border light:border-slate-100',
          styles.icon
        )}>
          <IconComponent size={28} />
        </div>
        
        <h3 className="text-xl font-bold text-white light:text-slate-800 mb-2">{nameAr}</h3>
        <p className="text-sm text-white/60 light:text-slate-500 mb-3">{descriptionAr}</p>
        <span className="text-xs text-white/40 light:text-slate-400 font-medium uppercase tracking-wider">{nameEn}</span>
      </div>

      {selected && (
        <motion.div
          className="absolute top-4 left-4 w-6 h-6 rounded-full bg-white/20 light:bg-white light:shadow-sm flex items-center justify-center border light:border-slate-100"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <div className={cn('w-3 h-3 rounded-full', `bg-${color}-400 light:bg-${color}-500`)} />
        </motion.div>
      )}
    </motion.button>
  );
}

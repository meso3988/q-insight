'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ComplianceRingProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const sizeStyles = {
  sm: { width: 80, stroke: 6, fontSize: 'text-lg' },
  md: { width: 120, stroke: 8, fontSize: 'text-2xl' },
  lg: { width: 160, stroke: 10, fontSize: 'text-4xl' },
};

function getScoreColor(score: number) {
  if (score >= 80) return { stroke: '#4f46e5', glow: 'rgba(79, 70, 229, 0.4)', lightGlow: 'rgba(79, 70, 229, 0.1)' };
  if (score >= 60) return { stroke: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)', lightGlow: 'rgba(245, 158, 11, 0.1)' };
  if (score >= 40) return { stroke: '#f97316', glow: 'rgba(249, 115, 22, 0.4)', lightGlow: 'rgba(249, 115, 22, 0.1)' };
  return { stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)', lightGlow: 'rgba(239, 68, 68, 0.1)' };
}


export function ComplianceRing({ score, size = 'md', showLabel = true }: ComplianceRingProps) {
  const { width, stroke, fontSize } = sizeStyles[size];
  const radius = (width - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - score) / 100) * circumference;
  const colors = getScoreColor(score);

  return (
    <div className="relative flex flex-col items-center gap-2">
      <div className="relative" style={{ width, height: width }}>
        <svg width={width} height={width} className="transform -rotate-90">
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-white/10 light:text-slate-100"
          />
          <motion.circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: progress }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="light:drop-shadow-sm"
            style={{ filter: `drop-shadow(0 0 8px ${colors.glow})` }}
          />

        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className={cn('font-bold text-white light:text-slate-800', fontSize)}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {score}%
          </motion.span>
        </div>
      </div>
      {showLabel && (
        <span className="text-sm text-white/60 light:text-slate-500 font-medium">نسبة الامتثال</span>
      )}
    </div>
  );
}

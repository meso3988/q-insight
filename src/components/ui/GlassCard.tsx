'use client';

import { cn } from '@/lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  variant?: 'default' | 'heavy' | 'light' | 'glow' | 'glow-violet' | 'gradient';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
}

const variantStyles = {
  default: cn(
    'glass',
    'light:bg-white/90 light:backdrop-blur-xl light:border-white light:shadow-premium'
  ),
  heavy: cn(
    'glass-heavy',
    'light:bg-white light:border-slate-100 light:shadow-premium-lg'
  ),
  light: cn(
    'glass-light',
    'light:bg-white/60 light:backdrop-blur-md light:border-white/50'
  ),
  glow: cn(
    'glass border-indigo-500/30 shadow-glow-sm hover:shadow-glow-md',
    'light:bg-white light:border-indigo-100 light:shadow-premium light:hover:shadow-premium-lg'
  ),
  'glow-violet': cn(
    'glass border-violet-500/30 shadow-glow-violet hover:shadow-[0_0_30px_rgba(139,92,246,0.5)]',
    'light:bg-white light:border-violet-100 light:shadow-premium light:hover:shadow-premium-lg'
  ),
  gradient: cn(
    'bg-gradient-to-br from-white/[0.08] to-white/[0.02] border-white/10 backdrop-blur-xl',
    'light:from-white light:to-slate-50 light:border-slate-100 light:shadow-premium'
  ),
};


const paddingStyles = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-6',
  xl: 'p-8',
};

export function GlassCard({
  children,
  className,
  variant = 'default',
  hover = true,
  interactive = false,
  padding = 'lg',
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        'rounded-[2rem]',
        variantStyles[variant],
        paddingStyles[padding],
        (hover || interactive) && 'transition-all duration-500 ease-in-out hover:-translate-y-1.5',
        interactive && 'cursor-pointer hover:bg-white/[0.06] hover:border-indigo-500/20 light:hover:bg-slate-50',
        className
      )}

      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

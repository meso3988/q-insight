'use client';

import { cn } from '@/lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface GlowButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'violet';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles = {
  primary: cn(
    'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-glow-sm hover:shadow-glow-md border border-white/10',
    'light:bg-indigo-600 light:bg-none light:text-white light:border-transparent light:shadow-md light:shadow-indigo-500/20 light:hover:bg-indigo-700'
  ),
  violet: cn(
    'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-glow-violet hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] border border-white/10',
    'light:bg-violet-600 light:bg-none light:text-white light:border-transparent light:shadow-md light:shadow-violet-500/20 light:hover:bg-violet-700'
  ),

  secondary: cn(
    'glass hover:bg-white/10 text-white border-white/10 hover:border-white/20',
    'light:bg-white light:text-slate-700 light:border-slate-200 light:hover:bg-slate-50 light:shadow-sm'
  ),
  ghost: cn(
    'bg-transparent text-white/60 hover:text-white hover:bg-white/5',
    'light:text-slate-500 light:hover:bg-slate-100 light:hover:text-slate-700'
  ),
  danger: cn(
    'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.3)] hover:shadow-[0_0_25px_rgba(244,63,94,0.5)] border border-white/10',
    'light:border-rose-200/50'
  ),
};

const sizeStyles = {
  xs: 'px-3 py-1.5 text-xs rounded-lg',
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-2.5 text-base rounded-2xl',
  lg: 'px-8 py-3.5 text-lg rounded-2xl',
  xl: 'px-10 py-4 text-xl rounded-3xl',
};

export function GlowButton({
  children,
  className,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'start',
  loading = false,
  fullWidth = false,
  disabled,
  ...props
}: GlowButtonProps) {
  return (
    <motion.button
      className={cn(
        "relative inline-flex items-center justify-center font-bold tracking-tight overflow-hidden transition-all duration-500",
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        (disabled || loading) && 'opacity-50 cursor-not-allowed saturate-0',
        className
      )}

      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      <span className="relative z-10">
        {!loading && icon && iconPosition === 'start' && icon}
        {children}
        {!loading && icon && iconPosition === 'end' && icon}
      </span>
      <span
        className="absolute inset-0 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-500 light:hidden"
        style={{
          background: "radial-gradient(circle at center, rgba(34,211,238,0.5) 0%, rgba(139,92,246,0.3) 60%, transparent 100%)"
        }}
      />

    </motion.button>
  );
}

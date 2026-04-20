'use client';

import { cn } from '@/lib/utils';

interface SkeletonLoaderProps {
  variant?: 'card' | 'text' | 'avatar' | 'button';
  className?: string;
}

export function SkeletonLoader({ variant = 'text', className }: SkeletonLoaderProps) {
  const baseClass = cn(
    "animate-pulse rounded-md bg-muted",
    "transition-all duration-300 ease-in-out",
    "light:bg-gray-200/80"
  );

  if (variant === 'card') {
    return (
      <div className={cn(
        'rounded-3xl bg-white/5 border border-white/10 p-6 shadow-sm',
        'light:bg-white light:border-slate-100 light:shadow-[0_8px_30px_rgb(0,0,0,0.04)]',
        className
      )}>
        <div className="flex items-start gap-4">
          <div className={cn(baseClass, 'w-14 h-14 rounded-2xl')} />
          <div className="flex-1 space-y-3 py-1">
            <div className={cn(baseClass, 'h-5 w-3/4')} />
            <div className={cn(baseClass, 'h-4 w-1/2')} />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <div className={cn(baseClass, 'h-4 w-full')} />
          <div className={cn(baseClass, 'h-4 w-5/6')} />
          <div className={cn(baseClass, 'h-4 w-2/3')} />
        </div>
      </div>
    );
  }

  if (variant === 'avatar') {
    return <div className={cn(baseClass, 'w-10 h-10 rounded-full shadow-sm', className)} />;
  }

  if (variant === 'button') {
    return <div className={cn(baseClass, 'h-11 w-28 rounded-2xl shadow-sm', className)} />;
  }

  return <div className={cn(baseClass, 'h-4 w-full', className)} />;
}

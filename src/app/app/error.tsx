'use client';

import { useEffect } from 'react';
import { GlassCard, GlowButton } from '@/components/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App Error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <GlassCard className="max-w-md w-full text-center p-8 border-rose-500/20">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={32} className="text-rose-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">حدث خطأ ما</h2>
        <p className="text-white/50 mb-8">
          نعتذر، حدث خطأ غير متوقع أثناء تحميل الصفحة.
        </p>
        <div className="flex gap-4 justify-center">
          <GlowButton
            onClick={() => window.location.reload()}
            variant="secondary"
            icon={<RefreshCw size={18} />}
          >
            تحديث الصفحة
          </GlowButton>
          <GlowButton
            onClick={reset}
            variant="primary"
          >
            المحاولة مرة أخرى
          </GlowButton>
        </div>
      </GlassCard>
    </div>
  );
}

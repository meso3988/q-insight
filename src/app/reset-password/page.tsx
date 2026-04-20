'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, Sparkles, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlowButton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isValidSession, setIsValidSession] = useState(false);

  useEffect(() => {
    // Supabase puts the token in the URL hash after redirect
    supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsValidSession(true);
      }
    });

    // Also check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setIsValidSession(true);
    });
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('كلمة المرور غير متطابقة');
      return;
    }
    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }

    setIsLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setIsLoading(false);

    if (updateError) {
      setError('حدث خطأ أثناء تحديث كلمة المرور. حاول طلب رابط جديد.');
    } else {
      setSuccess(true);
      setTimeout(() => router.push('/login'), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <motion.div
              className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-glow mb-4"
              whileHover={{ scale: 1.05 }}
            >
              <span className="text-white font-bold text-2xl">Q</span>
            </motion.div>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2">تعيين كلمة مرور جديدة</h1>
          <p className="text-white/50">أدخل كلمة المرور الجديدة لحسابك</p>
        </div>

        <div className={cn('p-8 rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-2xl')}>
          {success ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-6"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-5">
                <CheckCircle size={40} className="text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">تم التحديث بنجاح!</h2>
              <p className="text-white/50 text-sm">جاري تحويلك لصفحة تسجيل الدخول...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleReset} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              {/* كلمة المرور الجديدة */}
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">كلمة المرور الجديدة</label>
                <div className="relative">
                  <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8 أحرف على الأقل"
                    required
                    minLength={8}
                    className={cn(
                      'w-full pr-12 pl-12 py-3 rounded-xl',
                      'bg-white/5 border border-white/10 text-white',
                      'placeholder:text-white/30',
                      'focus:outline-none focus:border-cyan-500/50 transition-all'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* تأكيد كلمة المرور */}
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">تأكيد كلمة المرور</label>
                <div className="relative">
                  <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className={cn(
                      'w-full pr-12 pl-4 py-3 rounded-xl',
                      'bg-white/5 border border-white/10 text-white',
                      'placeholder:text-white/30',
                      'focus:outline-none focus:border-cyan-500/50 transition-all',
                      confirmPassword && password !== confirmPassword && 'border-rose-500/50'
                    )}
                  />
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-rose-400 text-xs mt-1.5">كلمة المرور غير متطابقة</p>
                )}
              </div>

              {/* Password strength indicator */}
              {password.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={cn(
                        'h-1 flex-1 rounded-full transition-all duration-300',
                        password.length >= i * 3
                          ? i <= 1 ? 'bg-rose-500' : i <= 2 ? 'bg-amber-500' : i <= 3 ? 'bg-cyan-500' : 'bg-emerald-500'
                          : 'bg-white/10'
                      )} />
                    ))}
                  </div>
                  <p className="text-white/30 text-xs">
                    {password.length < 6 ? 'ضعيفة' : password.length < 9 ? 'متوسطة' : password.length < 12 ? 'جيدة' : 'قوية جداً'}
                  </p>
                </div>
              )}

              <GlowButton
                type="submit"
                className="w-full"
                size="lg"
                icon={isLoading ? <Sparkles size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                disabled={isLoading || (confirmPassword.length > 0 && password !== confirmPassword)}
              >
                {isLoading ? 'جاري الحفظ...' : 'حفظ كلمة المرور الجديدة'}
              </GlowButton>
            </form>
          )}
        </div>

        <p className="text-center text-white/30 text-sm mt-6">© 2026 Q-Insight. جميع الحقوق محفوظة</p>
      </motion.div>
    </div>
  );
}

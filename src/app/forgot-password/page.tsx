'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Mail, ArrowRight, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlowButton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsLoading(false);

    if (resetError) {
      setError('حدث خطأ أثناء إرسال الرابط. تأكد من صحة البريد الإلكتروني.');
    } else {
      setSuccess(true);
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
          <h1 className="text-2xl font-bold text-white mb-2">استعادة كلمة المرور</h1>
          <p className="text-white/50">أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين</p>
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
              <h2 className="text-xl font-bold text-white mb-2">تم الإرسال!</h2>
              <p className="text-white/50 text-sm mb-6">
                تحقق من بريدك الإلكتروني <span className="text-cyan-400 font-medium">{email}</span>
                <br />ستصلك رسالة تحتوي على رابط إعادة تعيين كلمة المرور
              </p>
              <Link href="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                <ArrowRight size={16} />
                العودة لتسجيل الدخول
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@hospital.sa"
                    required
                    className={cn(
                      'w-full pr-12 pl-4 py-3 rounded-xl',
                      'bg-white/5 border border-white/10 text-white',
                      'placeholder:text-white/30',
                      'focus:outline-none focus:border-cyan-500/50 transition-all'
                    )}
                  />
                </div>
              </div>

              <GlowButton
                type="submit"
                className="w-full"
                size="lg"
                icon={isLoading ? <Sparkles size={18} className="animate-spin" /> : <Mail size={18} />}
                disabled={isLoading}
              >
                {isLoading ? 'جاري الإرسال...' : 'إرسال رابط الاستعادة'}
              </GlowButton>

              <Link href="/login" className="flex items-center justify-center gap-2 text-white/40 hover:text-white transition-colors text-sm mt-2">
                <ArrowRight size={15} />
                العودة لتسجيل الدخول
              </Link>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}

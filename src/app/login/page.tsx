'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlowButton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Check admin credentials via secure server route
      const adminRes = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (adminRes.ok) {
        router.push('/app/admin');
        return;
      }

      // Regular Supabase login via server-side API route
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        const msg = loginData.error || '';
        throw new Error(
          msg.includes('Invalid login credentials') || msg.includes('invalid')
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
            : msg.includes('Email not confirmed')
            ? 'يرجى تأكيد البريد الإلكتروني أولاً'
            : msg || 'بيانات الدخول غير صحيحة'
        );
      }

      const { role, specialty, full_name, access_token, refresh_token } = loginData;
      localStorage.setItem('q-insight-role', role);
      if (full_name) localStorage.setItem('q-insight-name', full_name);

      // Establish browser-side session so AppShell can read it
      const supabase = createClient();
      await supabase.auth.setSession({ access_token, refresh_token });

      if (role === 'consultant') {
        window.location.replace(`/app/admin/consultations?role=consultant&specialty=${specialty}`);
      } else {
        window.location.replace('/app');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'بيانات الدخول غير صحيحة';
      setError(message === 'Invalid login credentials' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      {/* Background Effects */}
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
          <h1 className="text-2xl font-bold text-white mb-2">مرحباً بعودتك</h1>
          <p className="text-white/50">سجل دخولك للوصول إلى منصة Q-Insight</p>
        </div>

        {/* Login Form */}
        <div className={cn(
          'p-8 rounded-3xl',
          'bg-white/[0.03] backdrop-blur-xl',
          'border border-white/10',
          'shadow-2xl'
        )}>
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                البريد الإلكتروني
              </label>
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
                    'focus:outline-none focus:border-cyan-500/50',
                    'transition-all duration-300'
                  )}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={cn(
                    'w-full pr-12 pl-12 py-3 rounded-xl',
                    'bg-white/5 border border-white/10 text-white',
                    'placeholder:text-white/30',
                    'focus:outline-none focus:border-cyan-500/50',
                    'transition-all duration-300'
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

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-white/60 cursor-pointer">
                <input type="checkbox" className="rounded border-white/20 bg-white/5" />
                تذكرني
              </label>
              <Link href="/forgot-password" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                نسيت كلمة المرور؟
              </Link>
            </div>

            {/* Submit */}
            <GlowButton
              type="submit"
              className="w-full"
              size="lg"
              icon={isLoading ? <Sparkles size={18} className="animate-spin" /> : <LogIn size={18} />}
              disabled={isLoading}
            >
              {isLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </GlowButton>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-900/50 text-white/40">أو</span>
            </div>
          </div>

          {/* Register Link */}
          <p className="text-center text-white/50">
            ليس لديك حساب؟{' '}
            <Link href="/register" className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
              سجل الآن
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-white/30 text-sm mt-6">
          © 2026 Q-Insight. جميع الحقوق محفوظة
        </p>
      </motion.div>
    </div>
  );
}

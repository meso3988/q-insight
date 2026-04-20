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
  User,
  Building2,
  UserPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlowButton } from '@/components/ui';
import { hospitals, phcCenters } from '@/data/mock-data';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    facilityId: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('كلمة المرور غير متطابقة');
      return;
    }
    if (formData.password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
            role: 'hospital_user',
            facility_id: formData.facilityId || null,
          },
        },
      });

      console.log('SignUp result:', { user: data?.user?.id, email: data?.user?.email, error: signUpError });

      if (signUpError) throw signUpError;

      setSuccess(true);
      if (data.session) {
        localStorage.setItem('q-insight-role', 'hospital_user');
        if (data.user) {
          supabase.from('profiles').upsert({
            id: data.user.id,
            email: formData.email,
            full_name: formData.name,
            role: 'hospital_user',
            facility_id: formData.facilityId || null,
          }).then(({ error }) => console.log('Profile upsert:', error?.message || 'ok'));
        }
        setTimeout(() => { window.location.href = '/app'; }, 1500);
      } else {
        setNeedsConfirmation(true);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الحساب';
      if (
        message.toLowerCase().includes('already registered') ||
        message.toLowerCase().includes('already exists') ||
        message.toLowerCase().includes('user already')
      ) {
        setError('__already_registered__');
      } else {
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-sm">
          <div className="w-24 h-24 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-6">
            <CheckCircle2 size={48} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">تم إنشاء الحساب بنجاح!</h2>
          {needsConfirmation ? (
            <>
              <p className="text-white/60 mb-2">تم إرسال رابط التأكيد إلى بريدك الإلكتروني</p>
              <p className="text-white/40 text-sm mb-6">يرجى فتح الرابط في بريدك ثم تسجيل الدخول</p>
              <Link href="/login" className="px-6 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/30 transition-colors">
                الذهاب لتسجيل الدخول
              </Link>
            </>
          ) : (
            <p className="text-white/50">جاري تحويلك للمنصة...</p>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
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
          <h1 className="text-2xl font-bold text-white mb-2">إنشاء حساب منشأة صحية</h1>
          <p className="text-white/50">سجّل منشأتك للوصول إلى خدمات الاستشارات</p>
        </div>

        <div className="p-8 rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-2xl">
          {error && error !== '__already_registered__' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm mb-5">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {error === '__already_registered__' && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm mb-5 space-y-3">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle size={16} />
                هذا البريد الإلكتروني مسجّل مسبقاً
              </div>
              <p className="text-amber-300/70 text-xs">يمكنك تسجيل الدخول بحسابك الموجود أو إعادة تعيين كلمة المرور</p>
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  className="flex-1 text-center px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-medium transition-colors text-xs"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  href="/forgot-password"
                  className="flex-1 text-center px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 font-medium transition-colors text-xs"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            {/* الاسم */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">الاسم الكامل *</label>
              <div className="relative">
                <User size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="أدخل اسمك الكامل" required className="w-full pr-11 pl-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 transition-all text-sm" />
              </div>
            </div>

            {/* البريد */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">البريد الإلكتروني *</label>
              <div className="relative">
                <Mail size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="example@hospital.sa" required className="w-full pr-11 pl-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 transition-all text-sm" />
              </div>
            </div>

            {/* المنشأة */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">المنشأة الصحية *</label>
              <div className="relative">
                <Building2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <select value={formData.facilityId} onChange={(e) => setFormData({ ...formData, facilityId: e.target.value })} required className={cn('w-full pr-11 pl-4 py-3 rounded-xl appearance-none bg-white/5 border border-white/10 text-white focus:outline-none focus:border-cyan-500/50 transition-all text-sm', !formData.facilityId && 'text-white/30')}>
                  <option value="" disabled className="bg-slate-900">اختر المنشأة...</option>
                  <optgroup label="المستشفيات" className="bg-slate-900">
                    {hospitals.map(h => <option key={h.id} value={h.id} className="bg-slate-900">{h.nameAr}</option>)}
                  </optgroup>
                  <optgroup label="مراكز الرعاية الأولية" className="bg-slate-900">
                    {phcCenters.map(p => <option key={p.id} value={p.id} className="bg-slate-900">{p.nameAr}</option>)}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* كلمة المرور */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">كلمة المرور *</label>
              <div className="relative">
                <Lock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type={showPassword ? 'text' : 'password'} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="8 أحرف على الأقل" required minLength={8} className="w-full pr-11 pl-10 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 transition-all text-sm" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* تأكيد كلمة المرور */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">تأكيد كلمة المرور *</label>
              <div className="relative">
                <Lock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} placeholder="••••••••" required className="w-full pr-11 pl-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 transition-all text-sm" />
              </div>
            </div>

            <GlowButton type="submit" className="w-full" size="lg"
              icon={isLoading ? <Sparkles size={18} className="animate-spin" /> : <UserPlus size={18} />}
              disabled={isLoading}
            >
              {isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
            </GlowButton>
          </form>

          <p className="text-center text-white/50 mt-5 text-sm">
            لديك حساب؟{' '}
            <Link href="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium">سجل دخولك</Link>
          </p>
        </div>

        <p className="text-center text-white/30 text-sm mt-6">© 2026 Q-Insight. جميع الحقوق محفوظة</p>
      </motion.div>
    </div>
  );
}

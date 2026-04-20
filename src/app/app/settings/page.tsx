'use client';

import { motion } from 'framer-motion';
import { 
  Settings, 
  Sun, 
  Moon, 
  Bell, 
  Globe, 
  Shield, 
  User,
  Palette,
  Monitor,
  MessageSquare,
  CheckCircle
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { GlassCard, GlowButton } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-10 p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 light:border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white mb-3 flex items-center gap-4 light:text-slate-900 tracking-tight">
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
              <Settings size={32} className="text-indigo-400 light:text-indigo-600" />
            </div>
            الإعدادات العامة
          </h1>
          <p className="text-white/50 text-xl light:text-slate-500 font-medium">تخصيص تجربتك وتفضيلاتك الشخصية في المنصة</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-6 light:border-slate-100">
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
              <Palette size={24} className="text-indigo-400 light:text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">مظهر المنصة</h2>
              <p className="text-white/40 text-base light:text-slate-500 font-medium">اختر نمط الألوان الذي يناسب بيئة عملك</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Dark Theme */}
            <button
              onClick={() => setTheme('dark')}
              className={cn(
                'relative p-8 rounded-[2rem] border-2 transition-all duration-500 text-right group overflow-hidden',
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-glow-sm'
                  : 'border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]',
                'light:border-slate-100 light:bg-slate-50/50 light:hover:bg-white light:hover:border-indigo-200',
                theme === 'dark' && 'light:border-indigo-500 light:bg-indigo-50 light:shadow-premium'
              )}
            >
              <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />
              
              {theme === 'dark' && (
                <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              
              <div className="flex items-center gap-5 mb-6 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-500">
                  <Moon size={32} className="text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white light:text-slate-800 tracking-tight">الوضع الليلي</h3>
                  <p className="text-white/40 text-sm light:text-slate-500 font-medium">مظهر داكن وأنيق مريح للعين</p>
                </div>
              </div>

              {/* Preview */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 relative z-10 shadow-inner">
                <div className="flex gap-2.5 mb-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                </div>
                <div className="space-y-3">
                  <div className="h-2.5 w-3/4 bg-white/10 rounded-full" />
                  <div className="h-2.5 w-1/2 bg-white/5 rounded-full" />
                  <div className="h-2.5 w-2/3 bg-indigo-500/20 rounded-full" />
                </div>
              </div>
            </button>

            {/* Light Theme */}
            <button
              onClick={() => setTheme('light')}
              className={cn(
                'relative p-8 rounded-[2rem] border-2 transition-all duration-500 text-right group overflow-hidden',
                theme === 'light'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-glow-sm'
                  : 'border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]',
                'light:border-slate-100 light:bg-slate-50/50 light:hover:bg-white light:hover:border-indigo-200',
                theme === 'light' && 'light:border-indigo-500 light:bg-white light:shadow-premium-lg'
              )}
            >
              <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />
              
              {theme === 'light' && (
                <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              
              <div className="flex items-center gap-5 mb-6 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-500">
                  <Sun size={32} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white light:text-slate-900 tracking-tight">الوضع النهاري</h3>
                  <p className="text-white/40 text-sm light:text-slate-500 font-medium">مظهر عصري فاتح وبألوان زاهية</p>
                </div>
              </div>

              {/* Preview */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm relative z-10">
                <div className="flex gap-2.5 mb-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="space-y-3">
                  <div className="h-2.5 w-3/4 bg-slate-100 rounded-full" />
                  <div className="h-2.5 w-1/2 bg-slate-50 rounded-full" />
                  <div className="h-2.5 w-2/3 bg-indigo-500/10 rounded-full" />
                </div>
              </div>
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Notifications Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <GlassCard className="p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-6 light:border-slate-100">
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
              <Bell size={24} className="text-indigo-400 light:text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">تفضيلات الإشعارات</h2>
              <p className="text-white/40 text-base light:text-slate-500 font-medium">تحكم في كيفية وموعد تلقي التنبيهات</p>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="flex items-center justify-between p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 light:bg-slate-50/50 light:border-slate-100 hover:light:bg-white hover:light:border-indigo-100 transition-all group shadow-inner">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 light:text-indigo-600">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <p className="text-lg font-black text-white light:text-slate-800 tracking-tight">إشعارات الاستشارات الجديدة</p>
                  <p className="text-white/40 text-sm light:text-slate-500 font-medium">تلقي تنبيه فوري عند وصول طلب استشارة جديد للمنصة</p>
                </div>
              </div>
              <div className="w-14 h-8 rounded-full bg-indigo-600 p-1.5 cursor-pointer shadow-lg shadow-indigo-500/20 transition-all hover:scale-110 flex items-center justify-end">
                <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </div>
            </div>

            <div className="flex items-center justify-between p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 light:bg-slate-50/50 light:border-slate-100 hover:light:bg-white hover:light:border-indigo-100 transition-all group shadow-inner">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 light:text-indigo-600">
                  <Bell size={24} />
                </div>
                <div>
                  <p className="text-lg font-black text-white light:text-slate-800 tracking-tight">إشعارات الردود والاعتماد</p>
                  <p className="text-white/40 text-sm light:text-slate-500 font-medium">تنبيهك عند الرد على استشاراتك أو اعتمادها من المراجعين</p>
                </div>
              </div>
              <div className="w-14 h-8 rounded-full bg-indigo-600 p-1.5 cursor-pointer shadow-lg shadow-indigo-500/20 transition-all hover:scale-110 flex items-center justify-end">
                <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Language Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <GlassCard className="p-10 light:bg-white light:border-slate-200/60 light:shadow-premium-xl rounded-[2.5rem]">
          <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-6 light:border-slate-100">
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 light:bg-indigo-50 light:border-indigo-100">
              <Globe size={24} className="text-indigo-400 light:text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white light:text-slate-900 tracking-tight">اللغة والنظام</h2>
              <p className="text-white/40 text-base light:text-slate-500 font-medium">تغيير لغة الواجهة وإعدادات التوطين</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button className="relative p-6 rounded-[1.5rem] border-2 border-indigo-500 bg-indigo-500/10 text-white font-black light:bg-indigo-600 light:text-white light:shadow-xl shadow-indigo-500/20 transition-all hover:scale-[1.02] flex items-center justify-between group">
              <span className="text-lg">العربية</span>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center light:bg-white/10">
                <CheckCircle size={20} className="text-white" />
              </div>
            </button>
            <button className="relative p-6 rounded-[1.5rem] border border-white/10 bg-white/[0.02] text-white/40 hover:border-white/20 hover:bg-white/[0.04] transition-all light:bg-slate-50 light:border-slate-200 light:text-slate-500 hover:light:bg-white hover:light:border-indigo-200 hover:light:text-indigo-600 hover:scale-[1.02] flex items-center justify-between group">
              <span className="text-lg font-bold">English (US)</span>
              <Globe size={20} className="text-white/10 light:text-slate-200 group-hover:text-indigo-400 transition-colors" />
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>

  );
}

'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { 
  Bell, 
  Search, 
  Globe, 
  ChevronDown,
  User,
  LogOut,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';

interface TopBarProps {
  userName?: string;
  userRole?: string;
  hospitalName?: string;
  isCollapsed?: boolean;
  isMobile?: boolean;
  onMobileMenuToggle?: () => void;
}

export function TopBar({ 
  userName = 'د. سارة الأحمد',
  userRole = 'مسؤول الجودة',
  hospitalName = 'مستشفى الملك فهد التخصصي',
  isCollapsed = false,
  isMobile = false,
  onMobileMenuToggle,
}: TopBarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    localStorage.removeItem('q-insight-role');
    localStorage.removeItem('q-insight-name');
    window.location.replace('/login');
  };

  const notifications = [
    { id: 1, title: 'تم الرد على استشارتك', time: 'منذ 5 دقائق', unread: true },
    { id: 2, title: 'تم اعتماد الوثيقة', time: 'منذ ساعة', unread: true },
    { id: 3, title: 'تذكير: مراجعة معلقة', time: 'منذ 3 ساعات', unread: false },
  ];

  return (
    <motion.header
      className={cn(
        "fixed top-0 left-0 z-30 h-16 md:h-20",
        "transition-all duration-300 ease-in-out",
        isMobile 
          ? "right-0" 
          : (isCollapsed ? "right-20" : "right-64 sm:right-72"),
        "glass-medium backdrop-blur-lg",
        "light:bg-white/80 light:backdrop-blur-xl light:border-b light:border-indigo-100/50 light:shadow-sm",
        'flex items-center justify-between px-4 md:px-8'
      )}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Right Side: Mobile Menu + Search & Hospital Info */}
      <div className="flex items-center gap-3 md:gap-6">
        {/* Mobile hamburger */}
        {isMobile && (
          <button
            onClick={onMobileMenuToggle}
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center transition-all',
              'bg-white/[0.05] border border-white/10 text-white/70',
              'light:bg-slate-100 light:border-slate-200 light:text-slate-600',
              'hover:bg-white/10 hover:text-white light:hover:bg-slate-200'
            )}
          >
            <Menu size={22} />
          </button>
        )}

        {/* Mobile: Q logo */}
        {isMobile && (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 light:from-indigo-500 light:to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 light:shadow-indigo-500/20 shrink-0">
            <span className="text-white font-bold text-base">Q</span>
          </div>
        )}

        {/* Desktop search */}
        {!isMobile && (
          <div className="relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-indigo-400 light:text-slate-400 light:group-focus-within:text-indigo-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="بحث عن أي شيء..."
              className={cn(
                'w-80 h-11 pr-12 pl-4 rounded-2xl text-sm font-arabic',
                'bg-white/[0.03] border border-white/[0.08]',
                'text-white placeholder:text-white/30',
                'light:bg-slate-50 light:border-slate-200/60 light:text-slate-900 light:placeholder:text-slate-400',
                'focus:outline-none focus:border-indigo-500/30 focus:bg-white/[0.05] focus:shadow-glow-sm',
                'light:focus:border-indigo-500/50 light:focus:bg-white light:focus:ring-4 light:focus:ring-indigo-500/5',
                'transition-all duration-300'
              )}
            />
          </div>
        )}

        {!isMobile && <div className="h-8 w-px bg-white/10 light:bg-slate-200" />}

        {!isMobile && (
          <div className="text-sm text-white/60 light:text-slate-500 font-medium bg-white/5 light:bg-slate-50 px-4 py-2 rounded-xl border border-white/5 light:border-slate-100">
            {hospitalName}
          </div>
        )}
      </div>

      {/* Left Side: Actions */}
      <div className="flex items-center gap-2 md:gap-4">

        <button
          onClick={toggleTheme}
          className={cn(
            'w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300',
            'bg-white/[0.03] border border-white/[0.08] text-white/60',
            'light:bg-white light:border-indigo-100 light:text-indigo-600 light:shadow-sm',
            'hover:bg-white/[0.08] hover:text-white hover:border-white/20',
            'light:hover:bg-indigo-50 light:hover:text-indigo-700 light:hover:border-indigo-200'
          )}
          title={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
        >
          {theme === 'dark' ? <Sun size={20} strokeWidth={2} /> : <Moon size={20} strokeWidth={2} />}
        </button>


        {!isMobile && (
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl',
              'bg-white/[0.03] border border-white/[0.08] text-white/60',
              'light:bg-white light:border-indigo-100 light:text-indigo-600 light:shadow-sm',
              'hover:bg-white/[0.08] hover:text-white hover:border-white/20 transition-all duration-300',
              'light:hover:bg-indigo-50 light:hover:text-indigo-700 light:hover:border-indigo-200'
            )}
          >
            <Globe size={18} strokeWidth={2} />
            <span className="text-sm font-semibold tracking-wide pt-0.5">{language === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
        )}


        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              'relative w-11 h-11 rounded-2xl',
              'bg-white/[0.03] border border-white/[0.08]',
              'flex items-center justify-center text-white/60',
              'light:bg-white light:border-indigo-100 light:text-indigo-600 light:shadow-sm',
              'hover:bg-white/[0.08] hover:text-white hover:border-white/20 transition-all duration-300',
              'light:hover:bg-indigo-50 light:hover:text-indigo-700 light:hover:border-indigo-200',
              showNotifications && 'bg-white/[0.08] text-white border-white/20 light:bg-indigo-50 light:text-indigo-700 light:border-indigo-200'
            )}
          >
            <Bell size={20} strokeWidth={2} />
            <span className="absolute top-3 right-3.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white/10 dark:ring-white/10 light:ring-white animate-pulse" />
          </button>


          {showNotifications && (
            <motion.div
              className={cn(
                'absolute top-full mt-4 w-80 md:w-96',
              isMobile ? 'left-auto right-0' : 'left-0',
                'glass-heavy rounded-2xl overflow-hidden'
              )}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
            >
              <div className="p-4 border-b border-white/10 light:border-slate-100 flex justify-between items-center">
                <h3 className="font-semibold text-white light:text-slate-800">الإشعارات</h3>
                <span className="text-xs text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded-full border border-cyan-500/20 light:bg-cyan-50 light:text-cyan-600 light:border-cyan-100">3 جديدة</span>
              </div>
              <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={cn(
                      'p-4 border-b border-white/5 hover:bg-white/[0.03] cursor-pointer transition-all duration-200 group',
                      'light:border-slate-50 light:hover:bg-slate-50',
                      notif.unread && 'bg-cyan-500/[0.02] light:bg-cyan-50/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-2 transition-all duration-300',
                        notif.unread ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]' : 'bg-transparent'
                      )} />
                      <div className="flex-1">
                        <p className="text-sm text-white/90 group-hover:text-white light:text-slate-700 light:group-hover:text-slate-900 transition-colors">{notif.title}</p>
                        <p className="text-xs text-white/40 mt-1.5 font-medium light:text-slate-400">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 text-center border-t border-white/10 bg-white/[0.02] light:border-slate-100 light:bg-slate-50/50">
                <button className="text-sm text-cyan-400 hover:text-cyan-300 light:text-cyan-600 light:hover:text-cyan-700 transition-colors font-medium">
                  عرض جميع الإشعارات
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className={cn(
              'flex items-center gap-3 pl-4 pr-2 py-1.5 rounded-xl transition-all duration-300',
              'border border-transparent hover:bg-white/[0.05] hover:border-white/[0.08]',
              'light:hover:bg-slate-100 light:hover:border-slate-200',
              showProfile && 'bg-white/[0.05] border-white/[0.08] light:bg-slate-100 light:border-slate-200'
            )}
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white/90 light:text-slate-800">{userName}</p>
              <p className="text-xs text-white/50 light:text-slate-500 font-medium">{userRole}</p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <User size={20} className="text-white" strokeWidth={2.5} />
            </div>

            <ChevronDown size={16} className={cn("text-white/40 light:text-slate-400 transition-transform duration-300", showProfile && "rotate-180")} />
          </button>

          {showProfile && (
            <motion.div
              className={cn(
                'absolute top-full left-0 mt-4 w-64',
                'glass-heavy rounded-2xl overflow-hidden'
              )}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
            >
              <div className="p-2 space-y-1">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/[0.08] hover:text-white transition-all duration-200 group light:text-slate-600 light:hover:bg-slate-50 light:hover:text-slate-900">
                  <Settings size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                  <span className="text-sm font-medium">الإعدادات</span>
                </button>
                <div className="h-px bg-white/5 light:bg-slate-100 mx-2 my-1" />
                <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 light:text-rose-600 light:hover:bg-rose-50 light:hover:text-rose-700 transition-all duration-200 group">
                  <LogOut size={18} className="group-hover:-translate-x-1 transition-transform duration-200" />
                  <span className="text-sm font-medium">تسجيل الخروج</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.header>
  );
}

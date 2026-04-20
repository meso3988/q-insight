'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquarePlus,
  MessagesSquare,
  FileSearch,
  BookOpen,
  ClipboardCheck,
  BarChart3,
  Sparkles,
  Settings,
  Building2,
  Users,
  ChevronLeft,
  ChevronRight,
  Bot,
  FileBox,
  Stethoscope,
  Video,
  LogOut,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface NavItem {
  id: string;
  labelAr: string;
  labelEn: string;
  icon: React.ElementType;
  href: string;
  badge?: number;
}

const hospitalUserNav: NavItem[] = [
  { id: 'dashboard', labelAr: 'لوحة التحكم', labelEn: 'Dashboard', icon: LayoutDashboard, href: '/app' },
  { id: 'new-consultation', labelAr: 'استشارة جديدة', labelEn: 'New Consultation', icon: MessageSquarePlus, href: '/app/consultation/new' },
  { id: 'live-consultation', labelAr: 'استشارة مباشرة', labelEn: 'Live Consultation', icon: Video, href: '/app/live-consultation' },
  { id: 'consultations', labelAr: 'استشاراتي', labelEn: 'My Consultations', icon: MessagesSquare, href: '/app/consultations', badge: 3 },
  { id: 'document-auditor', labelAr: 'مدقق الوثائق', labelEn: 'Document Auditor', icon: FileSearch, href: '/app/auditor' },
  { id: 'templates', labelAr: 'مكتبة القوالب', labelEn: 'Templates Library', icon: FileBox, href: '/app/templates' },
  { id: 'guidelines', labelAr: 'الإرشادات السريرية', labelEn: 'Clinical Guidelines', icon: Stethoscope, href: '/app/guidelines' },
  { id: 'knowledge', labelAr: 'مكتبة المعرفة', labelEn: 'Knowledge Library', icon: BookOpen, href: '/app/knowledge' },
  { id: 'question-of-month', labelAr: 'سؤال الشهر', labelEn: 'Question of Month', icon: Sparkles, href: '/app/question-of-month' },
  { id: 'settings', labelAr: 'الإعدادات', labelEn: 'Settings', icon: Settings, href: '/app/settings' },
];

const reviewerNav: NavItem[] = [
  { id: 'analytics', labelAr: 'التحليلات والتقارير', labelEn: 'Analytics', icon: BarChart3, href: '/app/analytics' },
  { id: 'review-queue', labelAr: 'قائمة المراجعة', labelEn: 'Review Queue', icon: ClipboardCheck, href: '/app/reviewer', badge: 12 },
  { id: 'knowledge-factory', labelAr: 'مصنع المعرفة', labelEn: 'Knowledge Factory', icon: Sparkles, href: '/app/knowledge-factory' },
];

const adminNav: NavItem[] = [
  { id: 'analytics', labelAr: 'التحليلات والتقارير', labelEn: 'Analytics', icon: BarChart3, href: '/app/analytics' },
  { id: 'admin-dashboard', labelAr: 'لوحة تحكم الأدمن', labelEn: 'Admin Dashboard', icon: LayoutDashboard, href: '/app/admin' },
  { id: 'consultations', labelAr: 'طلبات الاستشارات', labelEn: 'Consultations', icon: MessagesSquare, href: '/app/admin/consultations', badge: 3 },
  { id: 'live-requests', labelAr: 'الاستشارات المباشرة', labelEn: 'Live Requests', icon: Video, href: '/app/admin/live-consultations', badge: 2 },
  { id: 'consultants', labelAr: 'إحصائيات المستشارين', labelEn: 'Consultant Stats', icon: Stethoscope, href: '/app/admin/consultants' },
  { id: 'hospitals', labelAr: 'المنشآت الصحية', labelEn: 'Hospitals', icon: Building2, href: '/app/admin/hospitals' },
  { id: 'users', labelAr: 'المستخدمين', labelEn: 'Users', icon: Users, href: '/app/admin/users' },
  { id: 'templates', labelAr: 'مكتبة القوالب', labelEn: 'Templates Library', icon: FileBox, href: '/app/templates' },
  { id: 'guidelines', labelAr: 'الإرشادات السريرية', labelEn: 'Clinical Guidelines', icon: Stethoscope, href: '/app/guidelines' },
  { id: 'knowledge', labelAr: 'مكتبة المعرفة', labelEn: 'Knowledge Library', icon: BookOpen, href: '/app/knowledge' },
  { id: 'document-auditor', labelAr: 'مدقق الوثائق', labelEn: 'Document Auditor', icon: FileSearch, href: '/app/auditor' },
  { id: 'settings', labelAr: 'الإعدادات', labelEn: 'Settings', icon: Settings, href: '/app/settings' },
];

const consultantNav: NavItem[] = [
  { id: 'consultations', labelAr: 'طلبات الاستشارات', labelEn: 'Consultations', icon: MessagesSquare, href: '/app/admin/consultations', badge: 3 },
  { id: 'review-queue', labelAr: 'قائمة المراجعة', labelEn: 'Review Queue', icon: ClipboardCheck, href: '/app/reviewer', badge: 12 },
  { id: 'document-auditor', labelAr: 'مدقق الوثائق', labelEn: 'Document Auditor', icon: FileSearch, href: '/app/auditor' },
  { id: 'knowledge-factory', labelAr: 'مصنع المعرفة', labelEn: 'Knowledge Factory', icon: Sparkles, href: '/app/knowledge-factory' },
  { id: 'templates', labelAr: 'مكتبة القوالب', labelEn: 'Templates Library', icon: FileBox, href: '/app/templates' },
  { id: 'guidelines', labelAr: 'الإرشادات السريرية', labelEn: 'Clinical Guidelines', icon: Stethoscope, href: '/app/guidelines' },
  { id: 'knowledge', labelAr: 'مكتبة المعرفة', labelEn: 'Knowledge Library', icon: BookOpen, href: '/app/knowledge' },
  { id: 'question-of-month', labelAr: 'سؤال الشهر', labelEn: 'Question of Month', icon: Sparkles, href: '/app/question-of-month' },
  { id: 'analytics', labelAr: 'التحليلات والتقارير', labelEn: 'Analytics', icon: BarChart3, href: '/app/analytics' },
  { id: 'settings', labelAr: 'الإعدادات', labelEn: 'Settings', icon: Settings, href: '/app/settings' },
];

interface SidebarProps {
  userRole?: 'hospital_user' | 'cluster_reviewer' | 'admin' | 'consultant';
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobile?: boolean;
  isMobileOpen?: boolean;
}

export function Sidebar({ 
  userRole = 'hospital_user',
  isCollapsed,
  onToggleCollapse,
  isMobile = false,
  isMobileOpen = false,
}: SidebarProps) {
  const pathname = usePathname();
  
  // Get role query param to append to links
  const router = useRouter();
  const roleQuery = userRole === 'admin' ? '?role=admin' : userRole === 'consultant' ? '?role=consultant' : '?role=user';

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    localStorage.removeItem('q-insight-role');
    localStorage.removeItem('q-insight-name');
    window.location.replace('/login');
  };

  const renderNavSection = (items: NavItem[], title?: string) => (
    <div className="space-y-1">
      {title && !isCollapsed && (
        <p className="px-4 py-2 text-xs font-medium text-white/40 uppercase tracking-wider">
          {title}
        </p>
      )}
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
        const Icon = item.icon;

        return (
          <Link key={item.id} href={`${item.href}${roleQuery}`} onClick={() => isMobile && onToggleCollapse()}>
            <motion.div
              className={cn(
                'flex items-center gap-3 px-4 py-3 mx-2 rounded-2xl transition-all duration-300',
                'hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-indigo-50/80',
                isActive && 'bg-gradient-to-r from-cyan-500/20 to-teal-500/20 border border-cyan-500/30 shadow-glow-sm',
                isActive && 'light:from-indigo-500/10 light:to-indigo-600/10 light:border-indigo-200/50 light:shadow-sm'
              )}

              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center transition-colors',
                isActive 
                  ? 'bg-cyan-500/20 text-cyan-400 light:bg-indigo-500 light:text-white' 
                  : 'bg-white/5 text-white/60 light:bg-slate-100 light:text-slate-400'
              )}>

                <Icon size={20} />
              </div>
              
              {!isCollapsed && (
                <>
                  <span className={cn(
                    'flex-1 text-sm font-medium transition-colors',
                    isActive 
                      ? 'text-white light:text-indigo-700' 
                      : 'text-white/70 light:text-slate-600'

                  )}>
                    {item.labelAr}
                  </span>
                  
                  {item.badge && (
                    <span className={cn(
                      'px-2 py-0.5 text-xs font-medium rounded-full',
                      'bg-cyan-500/20 text-cyan-400',
                      'light:bg-indigo-100 light:text-indigo-600'
                    )}>

                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </motion.div>
          </Link>
        );
      })}
    </div>
  );

  // On mobile: hidden by default, slides in when isMobileOpen
  // On desktop: always visible, collapsible
  const sidebarVisible = isMobile ? isMobileOpen : true;

  return (
    <motion.aside
      className={cn(
        "fixed inset-y-0 right-0 z-50 overflow-y-auto",
        isMobile ? "w-72" : (isCollapsed ? "w-20" : "w-64 sm:w-72"),
        "glass-heavy backdrop-blur-lg",
        "transition-all duration-300 ease-in-out",
        "light:bg-white/90 light:backdrop-blur-md",
        "light:border-l light:border-slate-200",
        isMobile && !isMobileOpen && "translate-x-full",
        isMobile && isMobileOpen && "translate-x-0",
      )}
      initial={isMobile ? { x: 300 } : { x: 100, opacity: 0 }}
      animate={isMobile ? { x: isMobileOpen ? 0 : 300 } : { x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="p-8 flex items-center gap-4 border-b border-white/5 light:border-slate-100">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 light:from-indigo-500 light:to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 light:shadow-indigo-500/20 shrink-0">
          <span className="text-white font-bold text-xl">Q</span>
        </div>

        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-xl font-bold text-white light:text-slate-800 tracking-wide">Q-Insight</h1>
            <p className="text-xs text-white/40 light:text-slate-400 font-medium mt-0.5">مركز استشارات الجودة</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 py-8 px-4 overflow-y-auto custom-scrollbar space-y-8">
        {/* User sees only user navigation */}
        {userRole === 'hospital_user' && (
          renderNavSection(hospitalUserNav)
        )}
        
        {/* Consultant sees only consultant navigation */}
        {userRole === 'consultant' && (
          renderNavSection(consultantNav)
        )}
        
        {/* Admin sees admin + reviewer navigation only */}
        {userRole === 'admin' && (
          <>
            {renderNavSection(adminNav, 'الإدارة')}
            <div className="mx-2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            {renderNavSection(reviewerNav, 'المراجعة')}
          </>
        )}
        
        {/* Cluster reviewer sees user navigation then reviewer navigation */}
        {userRole === 'cluster_reviewer' && (
          <>
            {renderNavSection(hospitalUserNav)}
            <div className="mx-2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            {renderNavSection(reviewerNav, 'المراجعة')}
          </>
        )}
      </nav>

      {!isMobile && (
        <button
          onClick={onToggleCollapse}
          className={cn(
            'absolute top-1/2 -left-4 transform -translate-y-1/2',
            'w-8 h-16 rounded-full glass border border-white/10',
            'flex items-center justify-center text-white/40 hover:text-white',
            'hover:bg-white/10 hover:shadow-glow-sm transition-all duration-300',
            'focus:outline-none focus:ring-2 focus:ring-cyan-500/30'
          )}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      )}

      <div className="p-6 border-t border-white/5 space-y-3">
        <button
          onClick={handleSignOut}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-3 mx-0 rounded-2xl transition-all duration-300',
            'hover:bg-rose-500/10 text-white/50 hover:text-rose-400 group'
          )}
        >
          <div className="w-9 h-9 rounded-xl bg-white/5 group-hover:bg-rose-500/10 flex items-center justify-center transition-colors">
            <LogOut size={18} />
          </div>
          {!isCollapsed && <span className="text-sm font-medium">تسجيل الخروج</span>}
        </button>
        {!isCollapsed && (
          <div className="px-5 py-4 rounded-2xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <p className="text-xs text-white/40 mb-1.5 font-medium relative z-10">الإصدار التجريبي</p>
            <div className="flex items-center justify-between relative z-10">
              <p className="text-sm font-semibold text-white">v0.1.0-beta</p>
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

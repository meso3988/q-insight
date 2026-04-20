'use client';

import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ReactNode, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface AppShellProps {
  children: ReactNode;
  userRole?: 'hospital_user' | 'cluster_reviewer' | 'admin' | 'consultant';
}

export function AppShell({ children, userRole = 'hospital_user' }: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [profileName, setProfileName] = useState<string | undefined>(undefined);
  const [facilityName, setFacilityName] = useState<string | undefined>(undefined);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setIsCollapsed(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (userRole === 'admin') return;
    const savedName = localStorage.getItem('q-insight-name');
    if (savedName) {
      setProfileName(savedName);
      return;
    }
    const fetchProfile = async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, facility_id')
        .eq('id', session.user.id)
        .single();
      if (profile?.full_name) {
        setProfileName(profile.full_name);
        localStorage.setItem('q-insight-name', profile.full_name);
      }
      if (profile?.facility_id) setFacilityName(profile.facility_id);
    };
    fetchProfile();
  }, [userRole]);

  return (
    <div className="min-h-screen bg-[rgb(var(--background-start-rgb))] transition-colors duration-500">
      <div className="bg-mesh" />
      
      {/* Mobile overlay */}
      {isMobile && isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar 
        userRole={userRole} 
        isCollapsed={isCollapsed} 
        onToggleCollapse={() => isMobile ? setIsMobileMenuOpen(false) : setIsCollapsed(!isCollapsed)}
        isMobile={isMobile}
        isMobileOpen={isMobileMenuOpen}
      />
      <TopBar 
        isCollapsed={isCollapsed} 
        isMobile={isMobile}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        userName={userRole === 'admin' ? 'مدير النظام' : (profileName || (userRole === 'consultant' ? 'مستشار الجودة' : 'مستخدم المنصة'))}
        userRole={userRole === 'admin' ? 'الأدمن الأعلى' : userRole === 'consultant' ? 'مستشار جودة' : 'مستفيد'}
        hospitalName={userRole === 'admin' ? 'إدارة جودة التجمع' : (facilityName || (userRole === 'consultant' ? 'التجمع الصحي الثالث' : 'المنشأة الصحية'))}
      />
      
      <main className={cn(
        'transition-all duration-300 ease-in-out pt-16 md:pt-20 min-h-screen',
        isMobile ? 'mr-0' : (isCollapsed ? 'mr-20' : 'mr-64 sm:mr-72')
      )}>
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

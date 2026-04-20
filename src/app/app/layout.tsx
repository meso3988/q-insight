'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout';
import { Suspense, useEffect, useState } from 'react';

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [userRole, setUserRole] = useState<'admin' | 'hospital_user' | 'consultant'>('hospital_user');
  const [isRedirecting, setIsRedirecting] = useState(false);
  
  useEffect(() => {
    let activeRole: 'admin' | 'hospital_user' | 'consultant' = 'hospital_user';
    const roleParam = searchParams.get('role');
    const savedRole = localStorage.getItem('q-insight-role');

    // 1. Determine Role
    if (roleParam === 'admin') {
      activeRole = 'admin';
    } else if (roleParam === 'consultant') {
      activeRole = 'consultant';
    } else if (roleParam === 'user') {
      activeRole = 'hospital_user';
    } else if (savedRole === 'admin' || savedRole === 'hospital_user' || savedRole === 'consultant') {
      activeRole = savedRole as 'admin' | 'hospital_user' | 'consultant';
    }

    // 2. Enforce Admin/Consultant Role for Admin Routes
    if (pathname.startsWith('/app/admin')) {
      if (activeRole !== 'admin' && activeRole !== 'consultant') {
        activeRole = 'admin'; // Default to admin for these routes if not specifically consultant
      }
    }

    // 3. Save and Set Role
    localStorage.setItem('q-insight-role', activeRole);
    setUserRole(activeRole);
  }, [searchParams, pathname]);

  return (
    <AppShell userRole={userRole}>
      {children}
    </AppShell>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-cyan-500/30 border-t-cyan-500 animate-spin" />
          <p className="text-white/50 animate-pulse">جاري التحميل...</p>
        </div>
      </div>
    }>
      <AppLayoutContent>{children}</AppLayoutContent>
    </Suspense>
  );
}

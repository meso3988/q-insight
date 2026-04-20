'use client';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function LiveRequestsRedirect() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    const role = params.get('role') || 'admin';
    router.replace(`/app/admin/live-consultations?role=${role}`);
  }, [router, params]);
  return null;
}

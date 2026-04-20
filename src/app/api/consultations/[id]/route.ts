import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    );

    const isAdminSession = cookieStore.getAll().some(c => c.name === 'admin_session' && c.value === 'true');
    let userId: string | null = null;

    if (!isAdminSession) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
      userId = user.id;
    }

    const adminSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    const { data, error } = await adminSupabase
      .from('consultations')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) return NextResponse.json({ error: 'الاستشارة غير موجودة' }, { status: 404 });

    // Admin cookie session bypasses ownership check
    if (!isAdminSession && userId) {
      const { data: profile } = await adminSupabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

      const isOwner = data.submitted_by === userId;
      const isConsultant = profile?.role === 'consultant';
      const isProfileAdmin = profile?.role === 'admin';

      if (!isOwner && !isConsultant && !isProfileAdmin) {
        return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
      }
    }

    return NextResponse.json({ consultation: data });
  } catch (err) {
    console.error('Consultation detail API error:', err);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

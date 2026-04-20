import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const { searchParams } = new URL(req.url);
    const specialtyParam = searchParams.get('specialty');

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    );

    const adminSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    // Check session: admin cookie OR authenticated user
    const isAdminSession = cookieStore.getAll().some(c => c.name === 'admin_session' && c.value === 'true');
    let consultantSpecialty: string | null = specialtyParam;

    if (!isAdminSession) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });

      // If user is a consultant, look up their specialty from profile
      const { data: profile } = await adminSupabase
        .from('profiles')
        .select('role, specialty')
        .eq('id', user.id)
        .single();

      if (profile?.role === 'consultant' && profile.specialty) {
        consultantSpecialty = profile.specialty;
      } else if (profile?.role === 'admin') {
        consultantSpecialty = null; // admins see all
      }
    } else {
      consultantSpecialty = null; // admin cookie — see all
    }

    let query = adminSupabase
      .from('consultations')
      .select('id, case_number, subject, description, status, specialty, facility_id, ai_answer, consultant_answer, created_at, submitted_by')
      .order('created_at', { ascending: false });

    if (consultantSpecialty) {
      query = query.eq('specialty', consultantSpecialty);
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Fetch submitter names
    const submitterIds = Array.from(new Set((data || []).map((c: { submitted_by: string }) => c.submitted_by).filter(Boolean)));
    let profileMap: Record<string, string> = {};

    if (submitterIds.length > 0) {
      const { data: profiles } = await adminSupabase
        .from('profiles')
        .select('id, full_name')
        .in('id', submitterIds);
      profileMap = Object.fromEntries((profiles || []).map((p: { id: string; full_name: string }) => [p.id, p.full_name]));
    }

    const enriched = (data || []).map((c: Record<string, unknown>) => ({
      ...c,
      profiles: { full_name: profileMap[c.submitted_by as string] || null },
    }));

    return NextResponse.json({ consultations: enriched });
  } catch (err) {
    console.error('All consultations API error:', err);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

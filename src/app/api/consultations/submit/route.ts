import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();

    // Client with user's session (to identify the user)
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: () => {},
        },
      }
    );

    // Admin client bypasses RLS entirely
    const adminSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'غير مصرح — يجب تسجيل الدخول' }, { status: 401 });
    }

    const body = await req.json();
    const { subject, description, specialty, facility_id, hospitalId } = body;

    if (!subject || !specialty) {
      return NextResponse.json({ error: 'الحقول المطلوبة مفقودة' }, { status: 400 });
    }

    const caseNumber = `QI-${Date.now().toString().slice(-6)}`;

    const { data, error } = await adminSupabase.from('consultations').insert({
      case_number: caseNumber,
      subject,
      description: description || '',
      specialty,
      status: 'pending',
      facility_id: facility_id || hospitalId || '',
      submitted_by: user.id,
    }).select('id').single();

    if (error) {
      console.error('DB insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data.id, case_number: caseNumber });
  } catch (err) {
    console.error('Submit API error:', err);
    return NextResponse.json({ error: 'خطأ داخلي في الخادم' }, { status: 500 });
  }
}

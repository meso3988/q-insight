import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { email, password } = await request.json();

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, specialty, full_name')
    .eq('id', data.user.id)
    .single();

  return NextResponse.json({
    role: profile?.role || 'hospital_user',
    specialty: profile?.specialty || null,
    full_name: profile?.full_name || null,
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
}

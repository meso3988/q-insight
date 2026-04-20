import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function POST(request: Request) {
  const { consultationId, consultantAnswer } = await request.json();

  if (!consultationId || !consultantAnswer?.trim()) {
    return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );

  const { error } = await supabase
    .from('consultations')
    .update({
      consultant_answer: consultantAnswer.trim(),
      status: 'answered',
      answered_at: new Date().toISOString(),
    })
    .eq('id', consultationId);

  if (error) {
    console.error('Approve error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

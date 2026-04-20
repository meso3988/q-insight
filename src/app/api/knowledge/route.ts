import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

function makeSupabase() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

export async function GET() {
  const supabase = makeSupabase();
  const { data, error } = await supabase
    .from('knowledge_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data || [] });
}

export async function POST(request: Request) {
  const { questionAr, answerAr, pathway, consultationId, tags, relatedStandards } = await request.json();

  if (!questionAr?.trim() || !answerAr?.trim() || !pathway) {
    return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });
  }

  const supabase = makeSupabase();
  const { data, error } = await supabase
    .from('knowledge_items')
    .insert({
      question_ar: questionAr.trim(),
      answer_ar: answerAr.trim(),
      pathway,
      tags: tags || [],
      related_standards: relatedStandards || [],
      consultation_id: consultationId || null,
      is_anonymous: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, item: data });
}

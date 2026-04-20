import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const BUCKET = 'templates';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const isAdmin = cookieStore.getAll().some(
      c => c.name === 'admin_session' && c.value === 'true'
    );
    if (!isAdmin) {
      return NextResponse.json({ error: 'الحذف متاح للأدمن فقط' }, { status: 403 });
    }

    const db = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    const { data: template, error: fetchErr } = await db
      .from('templates')
      .select('file_path')
      .eq('id', params.id)
      .single();

    if (fetchErr || !template) {
      return NextResponse.json({ error: 'القالب غير موجود' }, { status: 404 });
    }

    await db.storage.from(BUCKET).remove([template.file_path]);

    const { error: deleteErr } = await db
      .from('templates')
      .delete()
      .eq('id', params.id);

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Template delete error:', e);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

/* Increment download counter */
export async function PATCH(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );
    await db.rpc('increment_downloads', { row_id: params.id });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false });
  }
}

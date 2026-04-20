import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const BUCKET = 'templates';

async function getDb() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

/* ── GET — public list ─────────────────────────────────────── */
export async function GET() {
  try {
    const db = await getDb();
    const { data, error } = await db
      .from('templates')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ templates: data || [] });
  } catch (e) {
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

/* ── POST — upload (admin or consultant) ───────────────────── */
export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const isAdmin = cookieStore.getAll().some(
      c => c.name === 'admin_session' && c.value === 'true'
    );

    let uploaderId: string | null = null;

    if (isAdmin) {
      uploaderId = 'admin';
    } else {
      const userClient = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
      );
      const { data: { user } } = await userClient.auth.getUser();
      if (!user) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });

      const db = await getDb();
      const { data: profile } = await db
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile || !['admin', 'consultant'].includes(profile.role)) {
        return NextResponse.json({ error: 'غير مصرح — فقط الأدمن والمستشارين' }, { status: 403 });
      }
      uploaderId = user.id;
    }

    const formData = await req.formData();
    const name        = formData.get('name') as string;
    const category    = formData.get('category') as string;
    const description = (formData.get('description') as string) || '';
    const file        = formData.get('file') as File | null;

    if (!name || !category || !file) {
      return NextResponse.json({ error: 'يرجى تعبئة جميع الحقول المطلوبة' }, { status: 400 });
    }

    const bytes  = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext    = file.name.split('.').pop()?.toLowerCase() || 'pdf';
    const path   = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const db = await getDb();

    const { error: storageErr } = await db.storage
      .from(BUCKET)
      .upload(path, buffer, { contentType: file.type, upsert: false });

    if (storageErr) {
      return NextResponse.json({ error: `خطأ في رفع الملف: ${storageErr.message}` }, { status: 500 });
    }

    const { data: { publicUrl } } = db.storage.from(BUCKET).getPublicUrl(path);
    const fileSize = file.size < 1024 * 1024
      ? `${(file.size / 1024).toFixed(0)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    const { error: dbErr } = await db.from('templates').insert({
      name,
      description,
      category,
      file_url: publicUrl,
      file_path: path,
      file_type: ext,
      file_size: fileSize,
      uploaded_by: uploaderId === 'admin' ? null : uploaderId,
    });

    if (dbErr) {
      await db.storage.from(BUCKET).remove([path]);
      return NextResponse.json({ error: dbErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Templates upload error:', e);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

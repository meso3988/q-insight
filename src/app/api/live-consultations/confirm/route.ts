import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const isAdminSession = cookieStore.getAll().some(
      c => c.name === 'admin_session' && c.value === 'true'
    );
    if (!isAdminSession) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const body = await req.json();
    const { id, action } = body;
    if (!id || !action) {
      return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });
    }

    const db = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    const ts = new Date().toISOString();
    let updateData: Record<string, unknown> = { updated_at: ts };

    if (action === 'confirm' || action === 'modify') {
      const { confirmed_date, confirmed_time, admin_notes } = body;
      if (!confirmed_date || !confirmed_time) {
        return NextResponse.json({ error: 'يرجى تحديد التاريخ والوقت' }, { status: 400 });
      }
      const roomId = `q-insight-${id.slice(0, 8)}`;
      const room_url = `https://meet.jit.si/${roomId}`;
      updateData = {
        ...updateData,
        status: 'confirmed',
        confirmed_date,
        confirmed_time,
        room_url,
        admin_notes: admin_notes || null,
      };
    } else if (action === 'reject') {
      const { rejected_reason } = body;
      updateData = {
        ...updateData,
        status: 'rejected',
        rejected_reason: rejected_reason || 'تعذّر قبول الطلب في هذا الوقت',
      };
    } else if (action === 'start') {
      updateData = { ...updateData, status: 'in_progress' };
    } else if (action === 'end') {
      updateData = { ...updateData, status: 'completed' };
    } else {
      return NextResponse.json({ error: 'action غير معروف' }, { status: 400 });
    }

    const { error } = await db
      .from('live_consultations')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Live consultation action error:', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Live consultation action error:', err);
    return NextResponse.json({ error: 'خطأ داخلي' }, { status: 500 });
  }
}

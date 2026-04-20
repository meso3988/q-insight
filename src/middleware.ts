import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const adminSession = request.cookies.get('admin_session');

  // Admin routes: require admin_session cookie
  if (pathname.startsWith('/app/admin') && !adminSession?.value) {
    // Check if logged in via Supabase as consultant
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Protected routes: require login (Supabase) OR admin session
  if (pathname.startsWith('/app') && !user && !adminSession?.value) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If logged in admin, don't show login/register
  if ((pathname === '/login' || pathname === '/register') && adminSession?.value) {
    return NextResponse.redirect(new URL('/app/admin', request.url));
  }

  // If logged in via Supabase, don't show login/register
  if ((pathname === '/login' || pathname === '/register') && user) {
    return NextResponse.redirect(new URL('/app', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/app/:path*', '/login', '/register'],
};

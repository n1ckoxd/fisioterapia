import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  // Return early if no keys are provided yet (development/setup phase)
  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // refrescar la sesión
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ruta = request.nextUrl.pathname;
  const esAgenda = ruta === '/agenda' || ruta.startsWith('/agenda/');

  // Proteger rutas /admin y la agenda privada
  if ((ruta.startsWith('/admin') || esAgenda) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = esAgenda ? '?next=/agenda' : '';
    return conCookies(NextResponse.redirect(loginUrl), supabaseResponse);
  }

  // Si estamos en login y ya hay sesión, ir a la agenda (si venía de ahí) o al panel
  if (ruta === '/login' && user) {
    const destino = request.nextUrl.clone();
    destino.pathname = request.nextUrl.searchParams.get('next') === '/agenda' ? '/agenda' : '/admin';
    destino.search = '';
    return conCookies(NextResponse.redirect(destino), supabaseResponse);
  }

  return supabaseResponse;
}

// Una redirección también debe llevar las cookies de sesión que Supabase acaba de renovar.
function conCookies(respuesta: NextResponse, origen: NextResponse) {
  origen.cookies.getAll().forEach((cookie) => respuesta.cookies.set(cookie));
  return respuesta;
}

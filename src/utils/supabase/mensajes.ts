// Textos para cuando falla el inicio de sesión: dicen la causa real,
// en vez de un «Credenciales inválidas» que también salía cuando la web no podía conectarse.

/** La web se construyó con los datos de Supabase (en Netlify van en «Environment variables»). */
export function supabaseConfigurado() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export const SIN_CONFIGURAR =
  'La web no está conectada a la base de datos: faltan los datos de Supabase en Netlify.';

const MUCHOS_INTENTOS = 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
const CLAVE_RECHAZADA =
  'La base de datos rechazó la conexión de la web: revisa los datos de Supabase en Netlify.';

/** Mensaje para quien intenta entrar, según el error que devuelve Supabase Auth. */
export function mensajeDeLogin(error: { code?: string; name?: string; status?: number }) {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.';
    case 'email_not_confirmed':
      return 'Esta cuenta todavía no está confirmada. Hay que confirmarla en Supabase.';
    case 'user_banned':
      return 'Esta cuenta está bloqueada.';
    case 'over_request_rate_limit':
      return MUCHOS_INTENTOS;
    case 'email_provider_disabled':
      return 'El inicio de sesión con correo está apagado en Supabase.';
  }
  if (error.status === 429) return MUCHOS_INTENTOS;
  // Supabase responde 401 cuando la clave de la web no sirve (por ejemplo, mal copiada en Netlify).
  if (error.status === 401) return CLAVE_RECHAZADA;
  // Sin respuesta de Supabase (sin internet, proyecto pausado o caído).
  if (error.name === 'AuthRetryableFetchError' || !error.status || error.status >= 500) {
    return 'No se pudo conectar con la base de datos. Prueba de nuevo en unos minutos.';
  }
  return 'No se pudo iniciar sesión. Revisa el correo y la contraseña.';
}

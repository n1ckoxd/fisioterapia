'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { mensajeDeLogin, SIN_CONFIGURAR, supabaseConfigurado } from '@/utils/supabase/mensajes';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Por favor, ingresa email y contraseña' };
  }

  // Sin estos datos la web usa una dirección de relleno y ningún correo podría entrar.
  if (!supabaseConfigurado()) {
    console.error('Login: la web se construyó sin NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.');
    return { error: SIN_CONFIGURAR };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('Login falló:', error.code ?? error.name, error.status ?? '');
    return { error: mensajeDeLogin(error) };
  }

  // Solo se vuelve a destinos conocidos de la web (nunca a una dirección que venga de fuera).
  const destino = formData.get('next') === '/agenda' ? '/agenda' : '/admin';

  revalidatePath('/', 'layout');
  redirect(destino);
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function salirDeAgendaAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login?next=/agenda');
}

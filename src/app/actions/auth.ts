'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Por favor, ingresa email y contraseña' };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: 'Credenciales inválidas' };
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

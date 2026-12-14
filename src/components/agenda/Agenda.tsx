'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { crearAlmacen } from './almacen';
import { iniciarAgenda } from './app';
import './agenda.css';

const CARGANDO = '<p class="cargando">Cargando tu agenda…</p>';

// La agenda se arma con su propio HTML dentro de este contenedor (ver app.js);
// React solo lo monta y lo desmonta.
export default function Agenda({ correo }: { correo: string }) {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const supabase = createClient();
    return iniciarAgenda(el, {
      almacen: crearAlmacen(supabase),
      correo,
      // Cierra la sesión y recarga la página entera: no queda nada de la agenda en memoria.
      salir: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.replace('/login?next=/agenda');
      },
    });
  }, [correo]);

  return <div ref={raiz} className="agenda-app" dangerouslySetInnerHTML={{ __html: CARGANDO }} />;
}

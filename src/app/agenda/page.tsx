import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { salirDeAgendaAction } from '@/app/actions/auth';
import Agenda from '@/components/agenda/Agenda';
import '@/components/agenda/agenda.css';

export const metadata: Metadata = {
  title: 'Agenda de pacientes',
  robots: { index: false, follow: false },
};

// Agenda privada: solo entran las cuentas de Supabase cuyo correo está en agenda_acceso
// (ver supabase_agenda.sql). Los datos además están protegidos en la base de datos.
export default async function AgendaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/agenda');
  }

  const { data: permitido, error } = await supabase.rpc('agenda_permitido');

  if (error || !permitido) {
    const sinActivar = error?.code === 'PGRST202';
    return (
      <div className="agenda-app">
        <header className="top">
          <div className="wrap">
            <div>
              <h1>Agenda de pacientes</h1>
              <p className="sub">{user.email ? `Entraste como ${user.email}` : 'Fisiosphere'}</p>
            </div>
          </div>
        </header>
        <div className="wrap" id="main">
          <div className="libre" style={{ marginTop: 24 }}>
            <p>
              <b>
                {sinActivar
                  ? 'La agenda todavía no está activada.'
                  : error
                    ? 'No se pudo comprobar tu acceso.'
                    : 'Tu cuenta no tiene acceso a la agenda.'}
              </b>
            </p>
            <p className="m">
              {sinActivar
                ? 'Falta ejecutar el archivo supabase_agenda.sql en el SQL Editor de Supabase.'
                : error
                  ? 'Vuelve a intentarlo en un momento.'
                  : 'Pide a quien administra Fisiosphere que agregue tu correo a la agenda.'}
            </p>
            <form action={salirDeAgendaAction} style={{ marginTop: 16 }}>
              <button type="submit" className="btn">
                Entrar con otra cuenta
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return <Agenda correo={user.email ?? ''} />;
}

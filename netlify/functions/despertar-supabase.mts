// Despertador de la base de datos.
// El plan gratis de Supabase pausa el proyecto si pasa 7 días casi sin uso, y entonces la web
// y la agenda dejan de funcionar hasta reactivarlo a mano. Netlify ejecuta esta tarea sola una
// vez al día (solo en la web publicada): hace una consulta pequeña para que cuente como uso.
// Solo lee: pide un artículo publicado del blog, algo que cualquiera puede ver. No toca la agenda.

const ESPERA_MS = 4000;

export default async function despertarSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) {
    console.error('Despertador: faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en Netlify.');
    return;
  }

  for (let intento = 1; intento <= 2; intento++) {
    try {
      const respuesta = await fetch(`${url}/rest/v1/articulos?select=id&limit=1`, {
        headers: { apikey: clave },
        signal: AbortSignal.timeout(ESPERA_MS),
      });
      if (respuesta.ok) {
        console.log(`Despertador: Supabase respondió bien (${respuesta.status}).`);
        return;
      }
      console.warn(`Despertador: Supabase respondió ${respuesta.status} (intento ${intento}).`);
    } catch (error) {
      console.warn(`Despertador: Supabase no respondió (intento ${intento}).`, error);
    }
  }
}

export const config = { schedule: '@daily' };

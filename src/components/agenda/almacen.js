// Guarda la agenda en Supabase: tablas agenda_pacientes y agenda_semanas (ver supabase_agenda.sql).
// Cada cambio se ve al instante en pantalla y se guarda detrás, en orden. Si un guardado falla,
// se vuelve a leer todo del servidor. Los cambios de otros celulares llegan en vivo y, por si acaso,
// cada minuto se vuelve a leer todo.

const PAGINA = 1000;
const CADA = 60000;
const espera = ms => new Promise(r => setTimeout(r, ms));
// Sin conexión o servidor ocupado: vale la pena reintentar una vez.
const reintentable = r => Boolean(r && r.error && (!r.status || r.status >= 500));
const conEstado = r => Object.assign(r.error, { status: r.status });

/** @param {import('@supabase/supabase-js').SupabaseClient} supabase */
export function crearAlmacen(supabase) {
  const pacientes = new Map();   // id -> datos del paciente
  const semanas = new Map();     // lunes 'AAAA-MM-DD' -> { citas: { id: cita } }
  const pendientes = new Map();  // 'p:<id>' o 's:<lunes>' -> escrituras sin confirmar
  const ultimo = new Map();      // misma clave -> número del último cambio hecho aquí
  const colas = new Map();       // misma clave -> última escritura en curso
  let oyente = null, alFallar = null, canal = null, tic = 0;
  let cerrado = false, cargando = null, repetir = false, fresco = false, unido = false, cambios = 0;

  const avisar = () => { if (!cerrado && oyente) oyente({ pacientes, semanas, fresco }); };
  const marcar = (k, n) => { const v = (pendientes.get(k) || 0) + n; if (v > 0) pendientes.set(k, v); else pendientes.delete(k); };

  async function todas(tabla, columnas, orden) {
    const filas = [];
    for (let desde = 0; ; desde += PAGINA) {
      const r = await supabase.from(tabla).select(columnas).order(orden).range(desde, desde + PAGINA - 1);
      if (r.error) throw conEstado(r);
      filas.push(...(r.data || []));
      if (!r.data || r.data.length < PAGINA) return filas;
    }
  }

  function cargar() {
    if (cerrado) return Promise.resolve();
    if (cargando) { repetir = true; return cargando; }
    const marca = cambios;
    // no pisar lo que se cambió aquí mientras se leía ni lo que aún se está guardando
    const propio = k => pendientes.has(k) || (ultimo.get(k) || 0) > marca;
    cargando = (async () => {
      try {
        const [ps, ss] = await Promise.all([
          todas('agenda_pacientes', 'id, datos', 'id'),
          todas('agenda_semanas', 'semana, citas', 'semana'),
        ]);
        if (cerrado) return;
        const p2 = new Map(), s2 = new Map();
        for (const f of ps) if (!propio('p:' + f.id)) p2.set(f.id, f.datos);
        for (const [id, v] of pacientes) if (propio('p:' + id)) p2.set(id, v);
        for (const f of ss) if (!propio('s:' + f.semana)) s2.set(f.semana, { citas: f.citas || {} });
        for (const [wk, v] of semanas) if (propio('s:' + wk)) s2.set(wk, v);
        pacientes.clear(); p2.forEach((v, k) => pacientes.set(k, v));
        semanas.clear(); s2.forEach((v, k) => semanas.set(k, v));
        fresco = true;
        avisar();
      } catch (e) {
        fresco = false;
        if (!cerrado && alFallar) alFallar(e);
      } finally {
        cargando = null;
        if (repetir && !cerrado) { repetir = false; cargar(); }
      }
    })();
    return cargando;
  }

  function enVivo(prefijo, clave, completo, aplicar) {
    return p => {
      const fila = p.eventType === 'DELETE' ? p.old : p.new;
      const k = fila && fila[clave];
      if (!k || pendientes.has(prefijo + k)) return;
      if (p.eventType !== 'DELETE' && !completo(p.new)) { cargar(); return; }
      aplicar(p.eventType === 'DELETE', k, p.new);
      avisar();
    };
  }

  async function conectarEnVivo() {
    try {
      const { data } = await supabase.auth.getSession();
      if (data && data.session) supabase.realtime.setAuth(data.session.access_token);
    } catch { /* sin conexión en vivo igual se lee cada minuto */ }
    if (cerrado) return;
    canal = supabase.channel('agenda-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'agenda_pacientes' }, enVivo('p:', 'id',
        n => Boolean(n && n.datos && typeof n.datos === 'object'),
        (borrar, id, n) => { if (borrar) pacientes.delete(id); else pacientes.set(id, n.datos); }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'agenda_semanas' }, enVivo('s:', 'semana',
        n => Boolean(n && n.citas && typeof n.citas === 'object'),
        (borrar, wk, n) => { if (borrar) semanas.delete(wk); else semanas.set(wk, { citas: n.citas }); }))
      .subscribe(estado => {
        // al volver a conectarse, se lee todo por si algo cambió mientras tanto
        if (estado === 'SUBSCRIBED') { if (unido) cargar(); unido = true; }
      });
  }

  const alVolver = () => { if (document.visibilityState === 'visible') cargar(); };

  function escribir(clave, local, remoto) {
    marcar(clave, 1);
    ultimo.set(clave, ++cambios);
    local();
    avisar();
    const esta = (colas.get(clave) || Promise.resolve()).catch(() => {}).then(async () => {
      let r = await remoto();
      if (reintentable(r)) { await espera(300 + Math.random() * 700); r = await remoto(); }
      if (r.error) throw conEstado(r);
    }).then(() => { marcar(clave, -1); }, e => { marcar(clave, -1); cargar(); throw e; });
    colas.set(clave, esta);
    esta.catch(() => {}).finally(() => { if (colas.get(clave) === esta) colas.delete(clave); });
    return esta;
  }

  return {
    /** Empieza a leer: `cambio` recibe los datos cada vez que cambian; `fallo`, los errores al leer. */
    escuchar(cambio, fallo) {
      oyente = cambio; alFallar = fallo;
      cargar();
      conectarEnVivo();
      tic = setInterval(() => { if (document.visibilityState === 'visible') cargar(); }, CADA);
      document.addEventListener('visibilitychange', alVolver);
      window.addEventListener('online', alVolver);
    },
    guardarPaciente(id, datos) {
      return escribir('p:' + id,
        () => { if (datos) pacientes.set(id, datos); else pacientes.delete(id); },
        () => datos
          ? supabase.from('agenda_pacientes').upsert({ id, datos })
          : supabase.from('agenda_pacientes').delete().eq('id', id));
    },
    guardarCita(semana, id, cita) {
      return escribir('s:' + semana,
        () => {
          const citas = { ...((semanas.get(semana) || {}).citas || {}) };
          if (cita) citas[id] = cita; else delete citas[id];
          semanas.set(semana, { citas });
        },
        () => supabase.rpc('agenda_guardar_cita', { p_semana: semana, p_id: id, p_cita: cita || null }));
    },
    cerrar() {
      cerrado = true;
      clearInterval(tic);
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('online', alVolver);
      if (canal) supabase.removeChannel(canal);
    },
  };
}

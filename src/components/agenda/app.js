// Agenda de pacientes de Fisiosphere: vistas por día, semana, mes, pacientes y cuentas del mes,
// con horario fijo semanal y lo que pagan y se gasta en pasajes en cada sesión.
// La pantalla se arma aquí con HTML; los datos los lee y guarda `almacen` (ver almacen.js).
// Todo dato escrito por una persona pasa por esc() antes de entrar al HTML.

const ESQUELETO = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-izq" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-der" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-mas" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
<symbol id="i-ok" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M4.5 19.5l1.2-3.6A7.8 7.8 0 1 1 8.4 18.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-copia" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
</svg>

<header class="top">
  <div class="wrap">
    <div>
      <h1>Agenda de pacientes</h1>
      <p class="sub" id="sub"><span id="quien"></span><button type="button" class="salir" id="salir">Salir</button></p>
    </div>
    <nav class="tabs" aria-label="Vistas">
      <button type="button" data-v="dia" aria-pressed="false">Día</button>
      <button type="button" data-v="semana" aria-pressed="true">Semana</button>
      <button type="button" data-v="mes" aria-pressed="false">Mes</button>
      <button type="button" data-v="pacientes" aria-pressed="false">Pacientes</button>
      <button type="button" data-v="cuentas" aria-pressed="false">Cuentas</button>
    </nav>
  </div>
</header>

<div class="wrap bar">
  <div class="nav" id="nav">
    <button type="button" class="btn ico" id="prev" aria-label="Semana anterior"><svg class="i" aria-hidden="true"><use href="#i-izq"/></svg></button>
    <button type="button" class="btn" id="hoy">Hoy</button>
    <button type="button" class="btn ico" id="next" aria-label="Semana siguiente"><svg class="i" aria-hidden="true"><use href="#i-der"/></svg></button>
    <label class="rango"><span id="rangoT">Esta semana</span><input type="date" id="ir" aria-label="Ir a una fecha"></label>
  </div>
  <div class="buscar" id="buscarW" hidden><input type="search" id="buscar" placeholder="Buscar por nombre, apoderado o distrito" aria-label="Buscar paciente" autocomplete="off"></div>
  <p class="stats" id="stats"></p>
  <div class="acts">
    <button type="button" class="btn pri" id="nuevaCita" disabled><svg class="i" aria-hidden="true"><use href="#i-mas"/></svg>Nueva cita</button>
    <button type="button" class="btn pri" id="nuevoPac" hidden disabled><svg class="i" aria-hidden="true"><use href="#i-mas"/></svg>Nuevo paciente</button>
  </div>
</div>

<div class="wrap"><p class="aviso" id="aviso" role="status" hidden></p></div>

<section class="wrap" id="vacio" hidden>
  <div class="vacio">
    <div>
      <h2>Arma tu semana de terapias</h2>
      <p>Agrega a cada niño o niña con los días y la hora en que lo atiendes: la agenda los repite cada semana. Después marcas cada sesión como atendida o la mueves a otro día cuando haga falta.</p>
      <div class="bts">
        <button type="button" class="btn pri" data-accion="nuevoPac"><svg class="i" aria-hidden="true"><use href="#i-mas"/></svg>Agregar paciente</button>
        <button type="button" class="btn" data-accion="nuevaCita">Agendar una cita suelta</button>
      </div>
    </div>
    <svg class="ilus" viewBox="0 0 360 250" role="img" aria-label="Semana con el mismo paciente en varios días">
      <ellipse cx="180" cy="238" rx="140" ry="9" fill="var(--band)" opacity=".12"/>
      <rect x="24" y="24" width="312" height="204" rx="22" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>
      <path d="M24 46a22 22 0 0 1 22-22h268a22 22 0 0 1 22 22v24H24z" fill="var(--band)"/>
      <rect x="84" y="10" width="13" height="32" rx="6.5" fill="#12A4A0"/>
      <rect x="263" y="10" width="13" height="32" rx="6.5" fill="#12A4A0"/>
      <g font-size="13" font-weight="800" fill="#9EE6DE" text-anchor="middle"><text x="55" y="63">L</text><text x="117" y="63">M</text><text x="180" y="63">M</text><text x="243" y="63">J</text><text x="305" y="63">V</text></g>
      <path d="M86 70v158M148 70v158M211 70v158M274 70v158" stroke="var(--line)" stroke-width="2"/>
      <rect x="33" y="82" width="44" height="46" rx="10" fill="#12A4A0"/>
      <path d="M45 105l6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="158" y="82" width="44" height="46" rx="10" fill="#12A4A0"/>
      <rect x="283" y="82" width="44" height="46" rx="10" fill="#12A4A0"/>
      <rect x="95" y="140" width="44" height="40" rx="10" fill="#00A8E8"/>
      <rect x="221" y="140" width="44" height="40" rx="10" fill="#00A8E8"/>
      <rect x="221" y="88" width="44" height="40" rx="10" fill="#F59E0B" opacity=".9"/>
      <rect x="33" y="170" width="44" height="40" rx="10" fill="#10B981"/>
      <rect x="158" y="170" width="44" height="40" rx="10" fill="#10B981"/>
      <path d="M232 194h14" stroke="var(--hot)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="228" cy="194" r="4" fill="var(--hot)"/>
    </svg>
  </div>
</section>

<div class="wrap" id="main"><div class="cargando">Cargando tu agenda…</div></div>

<dialog id="dlg" aria-label="Agenda"></dialog>
<div id="toast" role="status" aria-live="polite"></div>
`;

/**
 * Monta la agenda dentro de `raiz` y devuelve la función que la desmonta.
 * @param {HTMLElement} raiz
 * @param {{ almacen: ReturnType<typeof import('./almacen').crearAlmacen>, correo?: string, salir?: () => unknown }} opciones
 */
export function iniciarAgenda(raiz, { almacen, correo = '', salir = () => {} }) {
  raiz.innerHTML = ESQUELETO;
  const ac = new AbortController(), on = { signal: ac.signal };

  const $ = (s, el = raiz) => el.querySelector(s);
  const $$ = (s, el = raiz) => [...el.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clone = o => o == null ? null : JSON.parse(JSON.stringify(o));
  const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const str = v => typeof v === 'string' ? v : '';
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  const H = 52;
  const VISTAS = ['dia', 'semana', 'mes', 'pacientes', 'cuentas'];
  const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const DIASL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const COLORES = ['#12A4A0', '#00A8E8', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6', '#84CC16', '#F97316', '#0E7490', '#64748B'];
  const DURS = [30, 40, 45, 50, 60, 75, 90, 120];
  const ESTADOS = { pendiente: 'Pendiente', atendida: 'Atendida', falto: 'Faltó', cancelada: 'Canceló' };

  /* ---------- fechas y horas (siempre en hora local) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const dow = s => (pd(s).getDay() + 6) % 7 + 1;
  const lunes = s => addD(s, 1 - dow(s));
  const hoy = () => ymd(new Date());
  const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const aMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
  const h12 = t => { const m = aMin(t); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${pad(m % 60)} ${h < 12 ? 'am' : 'pm'}`; };
  const hCorta = h => `${h % 12 || 12} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
  const fLarga = s => { const d = pd(s); return `${DIASL[dow(s) - 1]} ${d.getDate()} de ${MESL[d.getMonth()]}`; };
  const fCorta = s => { const d = pd(s); return `${DIAS[dow(s) - 1]} ${d.getDate()} ${MES[d.getMonth()]}`; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const durTxt = m => m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
  const esF = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
  const esH = s => typeof s === 'string' && /^\d\d:\d\d$/.test(s);
  const rangoSem = l => { const a = pd(l), b = pd(addD(l, 6)); return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${MES[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${MES[a.getMonth()]} – ${b.getDate()} ${MES[b.getMonth()]} ${b.getFullYear()}`; };
  function edad(nac) {
    if (!esF(nac)) return '';
    const b = pd(nac), t = new Date();
    let m = (t.getFullYear() - b.getFullYear()) * 12 + t.getMonth() - b.getMonth();
    if (t.getDate() < b.getDate()) m--;
    if (m < 0) return '';
    if (m < 1) { const d = Math.max(0, Math.floor((t - b) / 864e5)); return d === 1 ? '1 día' : `${d} días`; }
    if (m < 24) return m === 1 ? '1 mes' : `${m} meses`;
    const y = Math.floor(m / 12), r = m % 12;
    return y < 6 && r ? `${y} años ${r} m` : `${y} años`;
  }

  /* ---------- datos en memoria ---------- */
  const P = new Map();   // pacientes por id
  const W = new Map();   // semanas: lunes 'AAAA-MM-DD' -> { citas: { id: cita | null } }
  const st = { vista: 'semana', sem: lunes(hoy()), dia: hoy(), mes: hoy().slice(0, 7), q: '', listo: false, fresco: false, modo: 'cargando', ini: 7, abiertos: new Set() };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const tinte = h => { const c = /^#[0-9a-fA-F]{6}$/.test(h || '') ? h : COLORES[0]; const [r, g, b] = rgb(c); return `--c:${c};--t:rgba(${r},${g},${b},.15);--b:rgba(${r},${g},${b},.55)`; };
  const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const badge = e => ESTADOS[e] && e !== 'pendiente' ? `<span class="badge ${e}">${ESTADOS[e]}</span>` : '';
  const nom = c => P.get(c.pid)?.nombre || c.nombre || 'Sin nombre';
  const corto = n => { const w = n.trim().split(/\s+/); return w.length > 1 ? `${w[0]} ${w[1].charAt(0)}.` : w[0]; };
  const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');
  const sinTildes = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const okC = c => c && typeof c === 'object' && typeof c.id === 'string' && esF(c.fecha) && esH(c.hora);
  const clampDur = v => Math.min(Math.max(Math.round(+v) || 60, 10), 480);

  /* ---------- plata: lo que pagan por sesión y el pasaje, en soles ---------- */
  const montoOk = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100000;
  // Acepta «80», «12.50», «12,50», «1,200» o «S/ 80». Vacío es 0; si no es un monto, NaN.
  function leerMonto(s) {
    let t = String(s ?? '').replace(/s\/|\s/gi, '');
    if (!t) return 0;
    t = /^\d+,\d{1,2}$/.test(t) ? t.replace(',', '.') : t.replace(/,/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return NaN;
    const v = Math.round(parseFloat(t) * 100) / 100;
    return montoOk(v) ? v : NaN;
  }
  const soles = v => { const n = Math.round(Math.abs(v) * 100) / 100; return `${v < 0 ? '− ' : ''}S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`; };
  const enInput = v => v ? (Number.isInteger(v) ? String(v) : v.toFixed(2)) : '';
  const limpiaPrecios = xs => (Array.isArray(xs) ? xs : []).filter(x => x && (x.desde === '' || esF(x.desde))).map(x => ({ desde: x.desde, cobro: montoOk(x.cobro) ? x.cobro : 0, pasaje: montoOk(x.pasaje) ? x.pasaje : 0 })).sort((a, b) => a.desde.localeCompare(b.desde));
  /* precio de un paciente en una fecha: cada cambio de precio guarda desde cuándo vale ('' = desde siempre) */
  function precioEn(p, f) { let r = null; for (const x of p?.precios || []) if (!x.desde || x.desde <= f) r = x; return { cobro: r?.cobro || 0, pasaje: r?.pasaje || 0 }; }
  const tienePrecio = p => (p?.precios || []).some(x => x.cobro || x.pasaje);
  const conPrecioDesde = (precios, desde, cobro, pasaje) => [...precios.filter(x => !x.desde || x.desde < desde), { desde, cobro, pasaje }];
  const noCuenta = e => e === 'falto' || e === 'cancelada';
  /* lo que vale una sesión: lo escrito en ella o, si no, el precio del paciente (si faltó o canceló, 0) */
  const precioBase = c => noCuenta(c.estado) ? { cobro: 0, pasaje: 0 } : precioEn(P.get(c.pid), c.fecha);
  function dinero(c) { const b = precioBase(c); return { cobro: montoOk(c.cobro) ? c.cobro : b.cobro, pasaje: montoOk(c.pasaje) ? c.pasaje : b.pasaje }; }

  const limpia = c => ({ ...c, pid: str(c.pid), nombre: str(c.nombre), estado: ESTADOS[c.estado] ? c.estado : 'pendiente', dur: clampDur(c.dur), nota: str(c.nota), of: str(c.of), oh: str(c.oh), cobro: montoOk(c.cobro) ? c.cobro : undefined, pasaje: montoOk(c.pasaje) ? c.pasaje : undefined });
  const full = c => ({ id: c.id, pid: c.pid || '', nombre: c.nombre || '', fecha: c.fecha, hora: c.hora, dur: clampDur(c.dur), estado: ESTADOS[c.estado] ? c.estado : 'pendiente', nota: c.nota || '', of: c.of || '', oh: c.oh || '', oculta: !!c.oculta, movida: c.movida || '', ...(montoOk(c.cobro) ? { cobro: c.cobro } : {}), ...(montoOk(c.pasaje) ? { pasaje: c.pasaje } : {}) });
  const rid = (pid, f, h) => `r-${pid}-${f.replace(/-/g, '')}-${h.replace(':', '')}`;

  function limpiaP(v, id) {
    const hs = (Array.isArray(v.horarios) ? v.horarios : []).filter(h => h && esF(h.desde)).map(h => ({
      desde: h.desde, hasta: esF(h.hasta) ? h.hasta : '',
      dias: (Array.isArray(h.dias) ? h.dias : []).filter(s => s && Number.isInteger(+s.d) && +s.d >= 1 && +s.d <= 7 && esH(s.hora)).map(s => ({ d: +s.d, hora: s.hora, dur: clampDur(s.dur) }))
    }));
    return { id, nombre: str(v.nombre).trim() || 'Sin nombre', nac: esF(v.nac) ? v.nac : '', apo: str(v.apo), tel: str(v.tel), distrito: str(v.distrito), dir: str(v.dir), motivo: str(v.motivo), notas: str(v.notas), color: /^#[0-9a-fA-F]{6}$/.test(v.color || '') ? v.color : COLORES[0], activo: v.activo !== false, alta: esF(v.alta) ? v.alta : '', creado: esF(v.creado) ? v.creado : '', horarios: hs, precios: limpiaPrecios(v.precios) };
  }

  /* horario fijo vigente en una fecha (o el próximo que empieza) */
  function planHoy(p, f = hoy()) {
    const hs = (p.horarios || []).slice().sort((a, b) => a.desde.localeCompare(b.desde));
    return hs.find(h => h.desde <= f && (!h.hasta || h.hasta >= f)) || hs.find(h => h.desde > f) || null;
  }
  /* nuevo horario desde una fecha: corta los anteriores y conserva la historia */
  function recortar(p, dias, desde) {
    const out = [];
    for (const h of p.horarios || []) {
      if (h.hasta && h.hasta < desde) { out.push(h); continue; }
      if (h.desde >= desde) continue;
      out.push({ ...h, hasta: addD(desde, -1) });
    }
    if (dias.length) out.push({ desde, hasta: '', dias: dias.slice().sort((a, b) => a.d - b.d) });
    return out;
  }
  function ocurrencias(f) {
    const d = dow(f), out = [], vistos = new Set();
    for (const p of P.values()) for (const h of p.horarios) {
      if (f < h.desde || (h.hasta && f > h.hasta)) continue;
      for (const s of h.dias) {
        if (s.d !== d) continue;
        const id = rid(p.id, f, s.hora);
        if (vistos.has(id)) continue;
        vistos.add(id);
        out.push({ id, pid: p.id, nombre: p.nombre, fecha: f, hora: s.hora, dur: s.dur, estado: 'pendiente', nota: '', of: f, oh: s.hora, virtual: true });
      }
    }
    return out;
  }
  const citasSemana = wk => W.get(wk)?.citas || {};
  function itemsDia(f) {
    const cs = citasSemana(lunes(f));
    const out = Object.values(cs).filter(c => okC(c) && c.fecha === f && !c.oculta).map(limpia);
    for (const o of ocurrencias(f)) if (!cs[o.id]) out.push(o);
    return out.sort((a, b) => a.hora.localeCompare(b.hora) || nom(a).localeCompare(nom(b), 'es'));
  }
  const buscar = (id, f) => esF(f) ? itemsDia(f).find(c => c.id === id) || null : null;
  const hayCitas = () => [...W.values()].some(w => Object.values(w.citas || {}).some(c => okC(c) && !c.oculta));
  function citasDe(pid, desde) {
    const out = [];
    for (const [wk, w] of W) {
      if (addD(wk, 6) < desde) continue;
      for (const [id, c] of Object.entries(w.citas || {})) if (okC(c) && c.pid === pid && c.fecha >= desde && !c.oculta) out.push({ wk, id, c });
    }
    return out;
  }
  /* citas de horario fijo que solo existían por el horario anterior */
  const limpiarFuturas = (pid, desde) => citasDe(pid, desde).filter(({ id, c }) => id.startsWith('r-') && (c.estado || 'pendiente') === 'pendiente' && !c.nota && c.fecha === c.of && c.hora === c.oh).map(({ wk, id }) => ({ wk, id, val: null }));
  const futurasPend = (pid, desde) => citasDe(pid, desde).filter(({ c }) => (c.estado || 'pendiente') === 'pendiente').map(({ wk, id }) => ({ wk, id, val: null }));

  function cambiosMover(c, f2, h2, extra = {}) {
    const n = full({ ...c, ...extra, fecha: f2, hora: h2, oculta: false, movida: '' });
    const wk1 = lunes(c.fecha), wk2 = lunes(f2);
    if (wk1 === wk2) return [{ wk: wk1, id: c.id, val: n }];
    n.id = nid('c');
    return [
      { wk: wk1, id: c.id, val: c.id.startsWith('r-') ? full({ ...c, oculta: true, movida: `${f2} ${h2}` }) : null },
      { wk: wk2, id: n.id, val: n }
    ];
  }
  const cambiosQuitar = c => [{ wk: lunes(c.fecha), id: c.id, val: c.id.startsWith('r-') ? full({ ...c, oculta: true }) : null }];

  /* ---------- guardado: Supabase (ver almacen.js) ---------- */
  const mensajeError = e => !e || !e.status ? 'No se pudo guardar: revisa tu internet e inténtalo otra vez.'
    : e.status === 401 ? 'Tu sesión terminó: toca «Salir» y vuelve a entrar para guardar.'
    : e.status === 403 ? 'Tu cuenta ya no tiene permiso para cambiar la agenda.'
    : 'No se pudo guardar. Inténtalo otra vez.';
  async function escribir(cambios) {
    try { await Promise.all(cambios.map(c => c.wk ? almacen.guardarCita(c.wk, c.id, c.val) : almacen.guardarPaciente(c.id, c.val))); return true; }
    catch (e) { toast(mensajeError(e)); return false; }
  }
  function aplicar(cambios, msg) {
    if (!st.listo || !cambios.length) return Promise.resolve(false);
    const antes = cambios.map(c => c.wk ? { wk: c.wk, id: c.id, val: clone(W.get(c.wk)?.citas?.[c.id]) } : { id: c.id, val: clone(P.get(c.id)) });
    if (msg) toast(msg, () => escribir(antes).then(ok => ok && toast('Listo, se deshizo el cambio.')));
    return escribir(cambios);
  }

  /* ---------- acciones ---------- */
  const MSG_EST = { atendida: 'sesión atendida', falto: 'faltó', cancelada: 'canceló', pendiente: 'vuelve a pendiente' };
  function cambiarEstado(c, e, silencioso) {
    // Si pasa de contarse a no contarse (faltó o canceló) o al revés, el monto vuelve al normal.
    const n = full({ ...c, ...(noCuenta(e) !== noCuenta(c.estado) ? { cobro: undefined, pasaje: undefined } : {}), estado: e });
    aplicar([{ wk: lunes(c.fecha), id: c.id, val: n }], silencioso ? '' : `${nom(c)}: ${MSG_EST[e]}`);
    return n;
  }
  function guardarNota(c, nota) {
    const n = full({ ...c, nota });
    aplicar([{ wk: lunes(c.fecha), id: c.id, val: n }]);
    return n;
  }
  /* monto propio de una sesión (undefined = el precio normal del paciente) */
  function guardarPlata(c, cobro, pasaje) {
    const n = full({ ...c, cobro, pasaje });
    aplicar([{ wk: lunes(c.fecha), id: c.id, val: n }]);
    return n;
  }
  function marcarSinMarcar() {
    const { sinMarcar } = cuentasMes(st.mes), n = sinMarcar.length;
    if (!n) return;
    aplicar(sinMarcar.map(c => ({ wk: lunes(c.fecha), id: c.id, val: full({ ...c, estado: 'atendida' }) })), n === 1 ? `${nom(sinMarcar[0])}: sesión atendida` : `${n} sesiones marcadas como atendidas`);
  }
  const mover = (c, f, h) => aplicar(cambiosMover(c, f, h), `Cita de ${nom(c)} movida al ${DIASL[dow(f) - 1]} ${pd(f).getDate()}, ${h12(h)}`);
  function colorLibre() {
    const uso = new Map(COLORES.map(c => [c, 0]));
    for (const p of P.values()) if (p.activo && uso.has(p.color)) uso.set(p.color, uso.get(p.color) + 1);
    return [...uso].sort((a, b) => a[1] - b[1])[0][0];
  }
  const durDef = () => clampDur(LS.get('agenda-dur') || 60);
  const durPac = pid => { const p = P.get(pid); return p ? planHoy(p)?.dias?.[0]?.dur || 0 : 0; };
  const durOpts = s => { const v = clampDur(s); return [...new Set([...DURS, v])].sort((a, b) => a - b).map(m => `<option value="${m}"${m === v ? ' selected' : ''}>${durTxt(m)}</option>`).join(''); };
  const waNum = t => { let d = String(t || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 9) d = '51' + d; return d.length >= 10 ? d : ''; };
  function recordatorio(c, p) {
    const t = hoy(), d = pd(c.fecha);
    const cuando = c.fecha === t ? 'hoy' : c.fecha === addD(t, 1) ? `mañana ${DIASL[dow(c.fecha) - 1]} ${d.getDate()}` : `el ${DIASL[dow(c.fecha) - 1]} ${d.getDate()} de ${MESL[d.getMonth()]}`;
    const quien = p.apo.replace(/\s*\(.*\)\s*$/, '').trim();
    return `${quien ? 'Hola, ' + quien : 'Hola'}. Le recuerdo la terapia de ${p.nombre} ${cuando} a las ${h12(c.hora)}. ¡Nos vemos!`;
  }
  const linkWa = (c, p) => p && waNum(p.tel) ? `https://wa.me/${waNum(p.tel)}?text=${encodeURIComponent(recordatorio(c, p))}` : '';
  const linkMapa = p => p && (p.dir || p.distrito) ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.dir, p.distrito, 'Lima, Perú'].filter(Boolean).join(', '))}` : '';

  /* ---------- vistas ---------- */
  const main = $('#main'), dlg = $('#dlg');
  const mqAng = matchMedia('(max-width: 640px)');

  function lay(list) {
    const ev = list.map(c => ({ c, s: aMin(c.hora), e: aMin(c.hora) + c.dur })).sort((a, b) => a.s - b.s || b.e - a.e);
    const out = [];
    let grupo = [], finG = -1;
    const cerrar = () => {
      const cols = [];
      for (const x of grupo) { let k = cols.findIndex(e => e <= x.s); if (k < 0) { k = cols.length; cols.push(0); } cols[k] = x.e; x.k = k; }
      for (const x of grupo) out.push({ c: x.c, col: x.k, ncol: cols.length });
      grupo = [];
    };
    for (const x of ev) { if (grupo.length && x.s >= finG) { cerrar(); finG = -1; } grupo.push(x); finG = Math.max(finG, x.e); }
    if (grupo.length) cerrar();
    return out;
  }
  const cuenta = its => its.filter(c => c.estado !== 'cancelada').length;
  const citasTxt = k => k ? `${k} ${k === 1 ? 'cita' : 'citas'}` : '';

  function vSemana() {
    const t = hoy(), ds = [...Array(7)].map((_, i) => addD(st.sem, i));
    const its = ds.map(itemsDia);
    const n = its[6].length || ds[6] === t ? 7 : 6;
    const dias = ds.slice(0, n), items = its.slice(0, n);
    if (mqAng.matches) return vLista(dias, items);
    let ini = 7, fin = 20;
    for (const c of items.flat()) { ini = Math.min(ini, Math.floor(aMin(c.hora) / 60)); fin = Math.max(fin, Math.ceil((aMin(c.hora) + c.dur) / 60)); }
    fin = Math.min(fin, 24);
    st.ini = ini;
    const alto = (fin - ini) * H, ahora = ahoraMin();
    const cab = dias.map((f, i) => `<button type="button" class="dh${f === t ? ' hoy' : ''}" data-ir="${f}" aria-label="Ver el ${fLarga(f)}"><b>${DIAS[i]}</b><span>${pd(f).getDate()}</span><small>${citasTxt(cuenta(items[i]))}</small></button>`).join('');
    const horas = [...Array(fin - ini)].map((_, i) => `<i style="top:${i * H + 3}px">${hCorta(ini + i)}</i>`).join('');
    const cols = dias.map((f, i) => {
      const evs = lay(items[i]).map(({ c, col, ncol }) => {
        const p = P.get(c.pid), top = (aMin(c.hora) - ini * 60) / 60 * H, h = Math.max(c.dur / 60 * H - 3, 26);
        return `<button type="button" class="ev ${c.estado}" data-id="${esc(c.id)}" data-f="${f}" title="${esc(nom(c))} · ${h12(c.hora)}" style="${tinte(p?.color)};top:${top}px;height:${h}px;left:calc(${col * 100 / ncol}% + 3px);width:calc(${100 / ncol}% - 6px)">${c.estado === 'atendida' ? ico('ok') : ''}<b><span class="nl">${esc(nom(c))}</span><span class="nc">${esc(corto(nom(c)))}</span></b><small>${h12(c.hora).slice(0, -3)}${p?.distrito ? ' · ' + esc(p.distrito) : ''}</small></button>`;
      }).join('');
      const now = f === t && ahora >= ini * 60 && ahora < fin * 60 ? `<div class="now" style="top:${(ahora - ini * 60) / 60 * H}px"></div>` : '';
      return `<div class="col${f === t ? ' hoy' : ''}" data-f="${f}" style="height:${alto}px">${evs}${now}</div>`;
    }).join('');
    return `<div class="wk" style="--n:${n}"><div class="wk-h"><div></div>${cab}</div><div class="wk-b"><div class="hrs" style="height:${alto}px">${horas}</div>${cols}</div></div>`;
  }

  const itemLista = c => { const p = P.get(c.pid); return `<li><button type="button" class="wl-it ${c.estado}" data-id="${esc(c.id)}" data-f="${c.fecha}" style="${tinte(p?.color)}"><span class="h">${h12(c.hora)}</span><b><span class="dot"></span>${esc(nom(c))}</b>${badge(c.estado)}<small>${esc(p?.distrito || '')}</small></button></li>`; };
  function vLista(dias, items) {
    const t = hoy();
    return `<div class="wl">${dias.map((f, i) => {
      const its = items[i];
      return `<section class="wl-d${f === t ? ' hoy' : ''}"><button type="button" class="wl-h" data-ir="${f}"><b>${cap(DIASL[i])} ${pd(f).getDate()}${f === t ? ' · hoy' : ''}</b><span>${citasTxt(cuenta(its)) || 'Libre'}</span></button>${its.length ? `<ul>${its.map(itemLista).join('')}</ul>` : ''}</section>`;
    }).join('')}</div>`;
  }

  /* ---------- mes: calendario con todas las citas ---------- */
  const porMes = v => v === 'mes' || v === 'cuentas';
  const diasMes = mes => { const out = []; for (let f = `${mes}-01`; f.startsWith(mes); f = addD(f, 1)) out.push(f); return out; };
  /* el día elegido dentro del mes que se ve: en el celular, sus citas van debajo del calendario */
  const diaSel = () => {
    if (st.dia.startsWith(st.mes)) return st.dia;
    if (st.mes === hoy().slice(0, 7)) return hoy();
    const f = `${st.mes}-01`;
    return dow(f) === 7 ? addD(f, 1) : f; // si el mes empieza en domingo, el lunes 2
  };
  const etiqueta = c => `${nom(c)}, ${h12(c.hora)}${c.estado !== 'pendiente' ? ', ' + ESTADOS[c.estado].toLowerCase() : ''}`;
  /* después de agendar o mover una cita, la vista va a su fecha */
  const seguir = f => { st.dia = f; st.sem = lunes(f); if (st.vista === 'mes') st.mes = f.slice(0, 7); };

  function vMes() {
    const t = hoy(), ds = diasMes(st.mes), ult = ds[ds.length - 1], dias = [];
    for (let f = lunes(ds[0]); f <= addD(ult, 7 - dow(ult)); f = addD(f, 1)) dias.push(f);
    const items = new Map(dias.map(f => [f, itemsDia(f)]));
    // Como en la semana, el domingo solo aparece si ese mes hay citas en domingo.
    const n = dias.some(f => dow(f) === 7 && (items.get(f).length || f === t)) ? 7 : 6;
    let visibles = n === 7 ? dias : dias.filter(f => dow(f) !== 7);
    // Si el mes empieza en domingo y no se muestra, la primera fila sería toda del mes anterior.
    if (n === 6 && dow(ds[0]) === 7) visibles = visibles.slice(6);
    const clase = f => `${f.startsWith(st.mes) ? '' : ' fuera'}${f === t ? ' hoy' : ''}`;
    const cab = largo => `<div class="mes-h" aria-hidden="true">${DIAS.slice(0, n).map(d => `<span>${largo ? d : d.charAt(0)}</span>`).join('')}</div>`;

    if (mqAng.matches) {
      // En el celular: puntitos de color por cita y, debajo, la lista del día que tocaste.
      const sel = diaSel(), its = items.get(sel) || itemsDia(sel);
      const celdas = visibles.map(f => {
        const vivas = items.get(f).filter(c => c.estado !== 'cancelada');
        const pts = vivas.slice(0, 4).map(c => `<i style="${tinte(P.get(c.pid)?.color)}"></i>`).join('') + (vivas.length > 4 ? '<i class="mas"></i>' : '');
        return `<button type="button" class="mc${clase(f)}${f === sel ? ' sel' : ''}" data-dia="${f}" aria-pressed="${f === sel}" aria-label="${fLarga(f)}${vivas.length ? ', ' + citasTxt(vivas.length) : ''}"><b>${pd(f).getDate()}</b><span class="pts">${pts}</span></button>`;
      }).join('');
      return `<div class="mes cel" style="--n:${n}">${cab(false)}<div class="mes-b">${celdas}</div></div>
      <div class="wl mes-dia"><section class="wl-d${sel === t ? ' hoy' : ''}"><div class="wl-h"><b>${cap(fLarga(sel))}${sel === t ? ' · hoy' : ''}</b><span>${citasTxt(cuenta(its)) || 'Libre'}</span></div>${its.length ? `<ul>${its.map(itemLista).join('')}</ul>` : ''}<div class="bts"><button type="button" class="btn sm" data-ir="${sel}">Ver el día</button><button type="button" class="btn sm" data-add="${sel}">${ico('mas')}Agregar cita</button></div></section></div>`;
    }

    const chip = c => `<button type="button" class="me ${c.estado}" data-id="${esc(c.id)}" data-f="${c.fecha}" style="${tinte(P.get(c.pid)?.color)}" aria-label="${esc(etiqueta(c))}" title="${esc(etiqueta(c))}">${c.estado === 'atendida' ? ico('ok') : '<span class="dot"></span>'}<span class="h">${h12(c.hora).slice(0, -3)}</span><span class="n">${esc(corto(nom(c)))}</span></button>`;
    const celdas = visibles.map(f => {
      const its = items.get(f), vis = its.length > 5 ? its.slice(0, 4) : its, k = cuenta(its);
      return `<div class="md${clase(f)}" data-f="${f}" data-nueva="${f}"><button type="button" class="mn" data-ir="${f}" aria-label="Ver el ${fLarga(f)}${k ? ', ' + citasTxt(k) : ''}">${pd(f).getDate()}</button>${vis.map(chip).join('')}${its.length > vis.length ? `<button type="button" class="vermas" data-ir="${f}">+${its.length - vis.length} más</button>` : ''}</div>`;
    }).join('');
    return `<div class="mes" style="--n:${n}">${cab(true)}<div class="mes-b">${celdas}</div></div>`;
  }

  function tarjeta(c, sig) {
    const p = P.get(c.pid), wa = linkWa(c, p), mapa = linkMapa(p), at = c.estado === 'atendida';
    const lugar = p ? [p.dir, p.distrito].filter(Boolean).join(', ') : '';
    return `<li class="it ${c.estado}${sig ? ' sig' : ''}">
      <div class="hora"><b>${h12(c.hora)}</b><span>${h12(hhmm(aMin(c.hora) + c.dur))}</span></div>
      <div class="card" data-id="${esc(c.id)}" data-f="${c.fecha}" style="${tinte(p?.color)}">
        <div class="t"><span class="dot"></span><b>${esc(nom(c))}</b>${p?.nac ? `<span class="edad">${esc(edad(p.nac))}</span>` : ''}${badge(c.estado) || (sig ? `<span class="badge sig">${sig}</span>` : '')}</div>
        ${p && (p.apo || p.tel) ? `<p class="m">${esc([p.apo, p.tel].filter(Boolean).join(' · '))}</p>` : ''}
        ${lugar ? `<p class="m">${esc(lugar)}</p>` : ''}
        ${p?.motivo ? `<p class="m">${esc(p.motivo)}</p>` : ''}
        ${c.nota ? `<p class="nota">${esc(c.nota)}</p>` : ''}
        <div class="acc">
          <button type="button" class="btn sm${at ? ' on' : ''}" data-st="atendida" aria-pressed="${at}">${ico('ok')}${at ? 'Atendida' : 'Marcar atendida'}</button>
          ${wa ? `<a class="btn sm" href="${esc(wa)}" target="_blank" rel="noopener">${ico('wa')}WhatsApp</a>` : ''}
          ${mapa ? `<a class="btn sm" href="${esc(mapa)}" target="_blank" rel="noopener">${ico('pin')}Cómo llegar</a>` : ''}
        </div>
      </div>
    </li>`;
  }

  function vDia() {
    const f = st.dia, t = hoy(), l = lunes(f);
    const chips = [...Array(7)].map((_, i) => { const d = addD(l, i); return `<button type="button" class="dc${d === f ? ' sel' : ''}${d === t ? ' hoy' : ''}" data-dia="${d}" aria-pressed="${d === f}" aria-label="${fLarga(d)}"><b>${DIAS[i]}</b><span>${pd(d).getDate()}</span><i>${cuenta(itemsDia(d)) || ''}</i></button>`; }).join('');
    const items = itemsDia(f), ahora = ahoraMin();
    const sig = f === t ? items.find(c => c.estado === 'pendiente' && aMin(c.hora) + c.dur > ahora) : null;
    let html = '', finAnt = null;
    for (const c of items) {
      const ini = aMin(c.hora);
      if (finAnt !== null && ini - finAnt >= 30) html += `<li class="gap">Libre ${durTxt(ini - finAnt)}</li>`;
      html += tarjeta(c, c === sig ? (ini <= ahora ? 'Ahora' : 'Siguiente') : '');
      if (c.estado !== 'cancelada') finAnt = Math.max(finAnt ?? 0, ini + c.dur);
    }
    return `<div class="dias7">${chips}</div>
    ${items.length ? `<div class="dhd"><button type="button" class="btn sm" data-accion="copiar">${ico('copia')}Copiar lista del día</button></div><ol class="agenda">${html}</ol>` : `<div class="libre"><p><b>No hay citas este día.</b></p><p class="m">Elige otro día de la semana o agrega una cita aquí.</p><p><button type="button" class="btn" data-add="${f}">${ico('mas')}Agregar cita</button></p></div>`}`;
  }

  function vPacientes() {
    const q = sinTildes(st.q.trim());
    const todos = [...P.values()].sort(porNombre).filter(p => !q || sinTildes([p.nombre, p.apo, p.distrito, p.motivo, p.tel].join(' ')).includes(q));
    const act = todos.filter(p => p.activo), alta = todos.filter(p => !p.activo);
    const ses = new Map(), prox = new Map(), t = hoy(), ahora = ahoraMin();
    for (const w of W.values()) for (const c of Object.values(w.citas || {})) if (okC(c) && c.estado === 'atendida' && !c.oculta) ses.set(c.pid, (ses.get(c.pid) || 0) + 1);
    for (let i = 0; i < 28; i++) { const f = addD(t, i); for (const c of itemsDia(f)) if (!prox.has(c.pid) && c.estado === 'pendiente' && (i > 0 || aMin(c.hora) + c.dur > ahora)) prox.set(c.pid, c); }
    const tarjetaP = p => {
      const h = planHoy(p), k = ses.get(p.id) || 0, pr = prox.get(p.id), pago = precioEn(p, t);
      const horario = h && h.dias.length ? h.dias.map(s => `<span class="chip">${DIAS[s.d - 1]} ${h12(s.hora)}</span>`).join('') + (h.desde > t ? `<span class="m">desde ${fCorta(h.desde)}</span>` : '') : `<span class="m">${p.activo ? 'Sin horario fijo' : 'Alta' + (p.alta ? ' el ' + fCorta(p.alta) : '')}</span>`;
      return `<button type="button" class="pc" data-pid="${esc(p.id)}" style="${tinte(p.color)}">
        <span class="t"><span class="dot"></span><b>${esc(p.nombre)}</b>${p.nac ? `<span class="edad">${esc(edad(p.nac))}</span>` : ''}</span>
        <span class="sched">${p.activo ? horario : `<span class="m">Alta${p.alta ? ' el ' + fCorta(p.alta) : ''}</span>`}</span>
        ${p.apo || p.tel ? `<span class="m">${esc([p.apo, p.tel].filter(Boolean).join(' · '))}</span>` : ''}
        ${p.distrito || p.motivo ? `<span class="m">${esc([p.distrito, p.motivo].filter(Boolean).join(' · '))}</span>` : ''}
        ${p.activo && tienePrecio(p) ? `<span class="m">${soles(pago.cobro)} por sesión${pago.pasaje ? ` · pasaje ${soles(pago.pasaje)}` : ''}</span>` : ''}
        <span class="m s">${k} ${k === 1 ? 'sesión atendida' : 'sesiones atendidas'}${pr ? ` · próxima: ${fCorta(pr.fecha)}, ${h12(pr.hora)}` : ''}</span>
      </button>`;
    };
    if (!todos.length) return `<div class="libre"><p><b>Ningún paciente coincide con «${esc(st.q.trim())}».</b></p><p class="m">Prueba con otro nombre o distrito.</p></div>`;
    return `${act.length ? `<div class="plist">${act.map(tarjetaP).join('')}</div>` : '<div class="libre"><p><b>No tienes pacientes activos.</b></p></div>'}
    ${alta.length ? `<details class="altas"${q ? ' open' : ''}><summary>Dados de alta (${alta.length})</summary><div class="plist">${alta.map(tarjetaP).join('')}</div></details>` : ''}`;
  }

  /* ---------- cuentas del mes ---------- */
  // Se cuenta una sesión atendida, o una que faltó o canceló si se anotó un monto en ella.
  // Una pendiente que ya pasó queda «sin marcar»; una que todavía no llega, «por atender».
  function cuentasMes(mes) {
    const t = hoy(), ahora = ahoraMin(), grupos = new Map(), sinMarcar = [];
    const tot = { n: 0, cobro: 0, pasaje: 0, faltan: 0, fCobro: 0, fPasaje: 0 };   // montos en céntimos
    for (let f = `${mes}-01`; f.startsWith(mes); f = addD(f, 1)) for (const c of itemsDia(f)) {
      const d = dinero(c), cc = Math.round(d.cobro * 100), cp = Math.round(d.pasaje * 100);
      const paso = c.fecha < t || (c.fecha === t && aMin(c.hora) + c.dur <= ahora);
      const tipo = c.estado === 'atendida' || (noCuenta(c.estado) && (cc || cp)) ? 'cuenta' : c.estado !== 'pendiente' ? 'nada' : paso ? 'sin' : 'falta';
      let g = grupos.get(c.pid);
      if (!g) grupos.set(c.pid, g = { pid: c.pid, nombre: nom(c), color: P.get(c.pid)?.color, items: [], n: 0, cobro: 0, pasaje: 0, sin: 0, faltan: 0 });
      g.items.push({ c, d, tipo });
      if (tipo === 'cuenta') { g.n++; g.cobro += cc; g.pasaje += cp; tot.n++; tot.cobro += cc; tot.pasaje += cp; }
      else if (tipo === 'falta') { g.faltan++; tot.faltan++; tot.fCobro += cc; tot.fPasaje += cp; }
      else if (tipo === 'sin') { g.sin++; sinMarcar.push(c); }
    }
    return { tot, sinMarcar, grupos: [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) };
  }
  const mesTxt = mes => `${MESL[+mes.slice(5) - 1]} ${mes.slice(0, 4)}`;
  const sesTxt = n => `${n} ${n === 1 ? 'sesión' : 'sesiones'}`;
  const ESTADO_CUENTA = { sin: 'Sin marcar', falta: 'Por atender' };

  function vCuentas() {
    const { tot, sinMarcar, grupos } = cuentasMes(st.mes), S = x => soles(x / 100);
    if (!grupos.length) return `<div class="libre"><p><b>No hay sesiones en ${mesTxt(st.mes)}.</b></p><p class="m">Cuando atiendas sesiones en este mes, aquí verás cuánto cobraste, lo que gastaste en pasajes y lo que te queda.</p></div>`;
    const n = sinMarcar.length, sinPrecio = grupos.filter(g => P.has(g.pid) && !tienePrecio(P.get(g.pid)));
    const pend = n ? `<div class="pend">
      <p><b>${n === 1 ? '1 sesión ya pasó y sigue' : `${n} sesiones ya pasaron y siguen`} sin marcar.</b> Márcalas para que cuenten en el mes: toca cada una o márcalas todas juntas.</p>
      <ul>${sinMarcar.slice(0, 14).map(c => `<li><button type="button" data-id="${esc(c.id)}" data-f="${c.fecha}" style="${tinte(P.get(c.pid)?.color)}"><span class="dot"></span>${fCorta(c.fecha)} · ${esc(corto(nom(c)))}</button></li>`).join('')}${n > 14 ? `<li class="m">y ${n - 14} más</li>` : ''}</ul>
      <button type="button" class="btn sm pri" data-accion="marcarTodas">${ico('ok')}${n === 1 ? 'Marcarla como atendida' : `Marcar las ${n} como atendidas`}</button>
    </div>` : '';
    const fila = ({ c, d, tipo }) => `<li><button type="button" class="cs ${tipo}" data-id="${esc(c.id)}" data-f="${c.fecha}"><span>${fCorta(c.fecha)} · ${h12(c.hora)}</span><span class="e">${ESTADO_CUENTA[tipo] || ESTADOS[c.estado]}</span><span class="v">${tipo === 'nada' ? '—' : soles(d.cobro) + (d.pasaje ? ` · pasaje ${soles(d.pasaje)}` : '')}</span></button></li>`;
    const grupo = g => `<details class="cp" data-g="${esc(g.pid)}"${st.abiertos.has(g.pid) ? ' open' : ''} style="${tinte(g.color)}">
      <summary><span class="dot"></span><b>${esc(g.nombre)}</b><span class="m">${[g.n ? sesTxt(g.n) : '', g.sin ? `${g.sin} sin marcar` : '', g.faltan ? `${g.faltan} por atender` : ''].filter(Boolean).join(' · ') || 'Nada que contar'}</span><span class="v">${S(g.cobro)}</span></summary>
      <div class="cp-b">
        <p class="m">Cobrado ${S(g.cobro)} · Pasajes ${S(g.pasaje)} · Te queda <b>${S(g.cobro - g.pasaje)}</b></p>
        ${P.has(g.pid) && !tienePrecio(P.get(g.pid)) ? `<p class="alerta">Aún no pusiste cuánto te paga por sesión.<button type="button" class="btn sm" data-pid="${esc(g.pid)}">Poner precio</button></p>` : ''}
        <ul class="cs-l">${g.items.map(fila).join('')}</ul>
      </div>
    </details>`;
    return `<div class="cuentas">
      <div class="tot">
        <div class="k neto"><span>Te queda</span><b>${S(tot.cobro - tot.pasaje)}</b><small>Lo cobrado menos los pasajes</small></div>
        <div class="k"><span>Cobrado</span><b>${S(tot.cobro)}</b><small>${sesTxt(tot.n)} ${tot.n === 1 ? 'contada' : 'contadas'}</small></div>
        <div class="k"><span>Pasajes</span><b>${S(tot.pasaje)}</b><small>Lo que gastaste en movilidad</small></div>
      </div>
      ${pend}
      ${tot.faltan ? `<p class="m">Faltan ${sesTxt(tot.faltan)} este mes: si las atiendes, sumarías ${S(tot.fCobro)} más${tot.fPasaje ? ` y gastarías ${S(tot.fPasaje)} en pasajes` : ''}.</p>` : ''}
      ${sinPrecio.length ? `<p class="m">${sinPrecio.length === 1 ? `${esc(sinPrecio[0].nombre)} aún no tiene` : `${sinPrecio.length} pacientes aún no tienen`} precio por sesión: sus sesiones se cuentan en S/ 0 hasta que lo pongas en su ficha.</p>` : ''}
      <div class="cps">${grupos.map(grupo).join('')}</div>
      <div class="dhd"><button type="button" class="btn sm" data-accion="copiarMes">${ico('copia')}Copiar resumen del mes</button></div>
    </div>`;
  }

  function resumen() {
    if (st.vista === 'cuentas') return '';
    if (st.vista === 'pacientes') { const n = [...P.values()].filter(p => p.activo).length; return n ? `${n} paciente${n === 1 ? '' : 's'} activo${n === 1 ? '' : 's'}` : ''; }
    const ds = st.vista === 'dia' ? [st.dia] : st.vista === 'mes' ? diasMes(st.mes) : [...Array(7)].map((_, i) => addD(st.sem, i));
    const its = ds.flatMap(itemsDia).filter(c => c.estado !== 'cancelada');
    if (!its.length) return st.vista === 'dia' ? '' : st.vista === 'mes' ? 'Mes libre' : 'Semana libre';
    const at = its.filter(c => c.estado === 'atendida').length, fa = its.filter(c => c.estado === 'falto').length;
    return citasTxt(its.length) + (at ? ` · ${at} atendida${at === 1 ? '' : 's'}` : '') + (fa ? ` · ${fa} faltó` : '');
  }

  function barra() {
    const v = st.vista, pac = v === 'pacientes', cue = v === 'cuentas', mes = porMes(v);
    $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    $('#nav').hidden = pac;
    $('#buscarW').hidden = !pac;
    $('#nuevaCita').hidden = pac || cue;
    $('#nuevoPac').hidden = !pac;
    $('#nuevaCita').disabled = $('#nuevoPac').disabled = !st.listo;
    $('#rangoT').textContent = v === 'dia' ? cap(fLarga(st.dia)) + (st.dia === hoy() ? ' · hoy' : '') : mes ? cap(mesTxt(st.mes)) : rangoSem(st.sem);
    $('#ir').value = v === 'dia' ? st.dia : v === 'mes' ? diaSel() : cue ? `${st.mes}-01` : st.sem;
    $('#prev').setAttribute('aria-label', v === 'dia' ? 'Día anterior' : mes ? 'Mes anterior' : 'Semana anterior');
    $('#next').setAttribute('aria-label', v === 'dia' ? 'Día siguiente' : mes ? 'Mes siguiente' : 'Semana siguiente');
    $('#stats').textContent = st.listo ? resumen() : '';
  }

  let drag = null, soltado = 0, pend = false;
  function render() {
    if (drag) { pend = true; return; }
    barra();
    const vacio = st.listo && !P.size && !hayCitas();
    $('#vacio').hidden = !vacio;
    if (!st.listo) { main.innerHTML = st.modo === 'error' ? '' : '<div class="cargando">Cargando tu agenda…</div>'; return; }
    main.innerHTML = vacio ? '' : st.vista === 'pacientes' ? vPacientes() : st.vista === 'cuentas' ? vCuentas() : st.vista === 'mes' ? vMes() : st.vista === 'dia' ? vDia() : vSemana();
  }
  function aviso(msg) { const a = $('#aviso'); a.textContent = msg; a.hidden = !msg; }
  let tT = 0;
  function toast(msg, deshacer) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${deshacer ? '<button type="button" class="btn sm">Deshacer</button>' : ''}`;
    el.classList.add('ver');
    clearTimeout(tT);
    tT = setTimeout(() => el.classList.remove('ver'), deshacer ? 9000 : 4000);
    if (deshacer) $('button', el).onclick = () => { el.classList.remove('ver'); deshacer(); };
  }

  /* ---------- navegación ---------- */
  function ver(v) {
    if (!VISTAS.includes(v)) return;
    const calendario = x => x === 'dia' || x === 'semana';
    if ((v === 'dia' || v === 'mes') && st.vista === 'semana' && lunes(st.dia) !== st.sem) st.dia = lunes(hoy()) === st.sem ? hoy() : st.sem;
    // El mes y las cuentas abren en el mes que estabas viendo; al volver al día o la semana se va a ese mes.
    if (porMes(v) && calendario(st.vista)) st.mes = (st.vista === 'dia' ? st.dia : addD(st.sem, 3)).slice(0, 7);
    if (st.vista === 'mes' && calendario(v)) { st.dia = diaSel(); st.sem = lunes(st.dia); }
    if (st.vista === 'cuentas' && calendario(v) && (v === 'dia' ? st.dia : addD(st.sem, 3)).slice(0, 7) !== st.mes) {
      st.dia = st.mes === hoy().slice(0, 7) ? hoy() : `${st.mes}-01`;
      st.sem = lunes(st.dia);
    }
    if (v === 'semana' && st.vista === 'dia') st.sem = lunes(st.dia);
    st.vista = v;
    LS.set('agenda-vista', v);
    if (location.hash.slice(1) !== v) history.replaceState(history.state, '', '#' + v);
    render();
  }
  function paso(n) {
    if (porMes(st.vista)) { const [y, m] = st.mes.split('-').map(Number); st.mes = ymd(new Date(y, m - 1 + n, 1)).slice(0, 7); }
    else if (st.vista === 'dia') { st.dia = addD(st.dia, n); st.sem = lunes(st.dia); }
    else st.sem = addD(st.sem, 7 * n);
    render();
  }
  function irHoy() { st.dia = hoy(); st.sem = lunes(st.dia); st.mes = st.dia.slice(0, 7); render(); }

  /* ---------- ventanas ---------- */
  function abrir() { if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
  function err(sel, msg) {
    $$('.err', dlg).forEach(x => x.remove());
    const el = $(sel, dlg); if (!el) return;
    const p = document.createElement('p'); p.className = 'err'; p.textContent = msg;
    (el.closest('.f, fieldset') || el.parentElement).append(p);
    el.focus();
  }

  function abrirVer(c) {
    const p = P.get(c.pid), wa = linkWa(c, p), mapa = linkMapa(p);
    const fijo = c.id.startsWith('r-') && esF(c.of);
    dlg.dataset.tipo = 'ver'; dlg._c = c;
    dlg.innerHTML = `<div class="dlg" style="${tinte(p?.color)}">
      <header><span class="dot"></span><h2>${esc(nom(c))}</h2>${p?.nac ? `<span class="edad">${esc(edad(p.nac))}</span>` : ''}<button type="button" class="x" data-cerrar aria-label="Cerrar">×</button></header>
      <p class="cuando"><b>${cap(fLarga(c.fecha))}</b><span>${h12(c.hora)} – ${h12(hhmm(aMin(c.hora) + c.dur))}</span></p>
      ${fijo ? `<p class="m">Horario fijo de cada ${DIASL[dow(c.of) - 1]}${c.fecha !== c.of || c.hora !== c.oh ? `; esta vez se movió desde el ${fCorta(c.of)}, ${h12(c.oh)}` : ''}.</p>` : ''}
      <div class="seg" role="group" aria-label="Estado de la cita">${Object.entries(ESTADOS).map(([k, v]) => `<button type="button" data-est="${k}" aria-pressed="${c.estado === k}">${v}</button>`).join('')}</div>
      <div class="plata">
        <label class="f">Te pagan<span class="sol"><i>S/</i><input id="d-cobro" inputmode="decimal" autocomplete="off" placeholder="0" value="${enInput(dinero(c).cobro)}"></span></label>
        <label class="f">Pasaje<span class="sol"><i>S/</i><input id="d-pasaje" inputmode="decimal" autocomplete="off" placeholder="0" value="${enInput(dinero(c).pasaje)}"></span></label>
        <p class="m" id="d-plata-m">${notaPlata(c)}</p>
      </div>
      ${p ? `<dl class="info">
        ${p.apo ? `<div><dt>Apoderado</dt><dd>${esc(p.apo)}</dd></div>` : ''}
        ${p.tel ? `<div><dt>Celular</dt><dd><a href="tel:${esc(p.tel.replace(/[^\d+]/g, ''))}">${esc(p.tel)}</a></dd></div>` : ''}
        ${p.dir || p.distrito ? `<div><dt>Dirección</dt><dd>${esc([p.dir, p.distrito].filter(Boolean).join(', '))}</dd></div>` : ''}
        ${p.motivo ? `<div><dt>Motivo</dt><dd>${esc(p.motivo)}</dd></div>` : ''}
        ${p.notas ? `<div><dt>Notas</dt><dd>${esc(p.notas)}</dd></div>` : ''}
      </dl>` : '<p class="m">Este paciente ya no está en tu lista.</p>'}
      ${wa || mapa ? `<div class="links">${wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">${ico('wa')}Recordar por WhatsApp</a>` : ''}${mapa ? `<a class="btn" href="${esc(mapa)}" target="_blank" rel="noopener">${ico('pin')}Cómo llegar</a>` : ''}</div>` : ''}
      <label class="f">Nota de esta sesión<textarea id="d-nota" rows="3" placeholder="Qué trabajaron, cómo le fue…">${esc(c.nota)}</textarea></label>
      <footer><button type="button" class="btn link peligro" data-quitar>${c.id.startsWith('r-') ? 'Quitar solo esta vez' : 'Eliminar cita'}</button><span class="sp"></span>${p ? '<button type="button" class="btn" data-verpac>Ver paciente</button>' : ''}<button type="button" class="btn pri" data-editar>Mover o editar</button></footer>
    </div>`;
    abrir();
  }
  function notaPendiente() {
    const ta = $('#d-nota', dlg), c = dlg._c;
    if (dlg.dataset.tipo !== 'ver' || !ta || !c) return;
    const v = ta.value.trim();
    if (v !== (c.nota || '')) dlg._c = guardarNota(c, v);
  }
  function notaPlata(c) {
    const p = P.get(c.pid);
    if (montoOk(c.cobro) || montoOk(c.pasaje)) {
      const b = precioBase(c), normal = !noCuenta(c.estado) && (b.cobro || b.pasaje) ? ` (el normal es ${soles(b.cobro)}${b.pasaje ? ` y pasaje ${soles(b.pasaje)}` : ''})` : '';
      return `Monto solo de esta sesión${normal}. <button type="button" class="btn link" data-normal>${noCuenta(c.estado) ? 'Borrar' : 'Volver al normal'}</button>`;
    }
    if (noCuenta(c.estado)) return `${ESTADOS[c.estado]}: no se cuenta en el mes. Si igual te pagaron o gastaste pasaje, escríbelo aquí.`;
    if (p && !tienePrecio(p)) return `Aún no pusiste cuánto te paga ${esc(p.nombre)} por sesión. Ponlo en «Ver paciente» y se usará en todas sus sesiones.`;
    return p ? `Precio de ${esc(p.nombre)}. Si esta vez fue distinto, cámbialo aquí.` : '';
  }
  function pintarPlata() {
    const c = dlg._c, ic = $('#d-cobro', dlg), ip = $('#d-pasaje', dlg), m = $('#d-plata-m', dlg);
    if (!c || !ic || !ip || !m) return;
    const d = dinero(c);
    if (document.activeElement !== ic) ic.value = enInput(d.cobro);
    if (document.activeElement !== ip) ip.value = enInput(d.pasaje);
    m.innerHTML = notaPlata(c);
  }
  /* guarda lo escrito en «Te pagan» y «Pasaje»; si es igual al precio normal no se guarda aparte */
  function plataPendiente() {
    const c = dlg._c, ic = $('#d-cobro', dlg), ip = $('#d-pasaje', dlg);
    if (dlg.dataset.tipo !== 'ver' || !c || !ic || !ip) return;
    const vc = leerMonto(ic.value), vp = leerMonto(ip.value), d = dinero(c), b = precioBase(c);
    if (Number.isNaN(vc) || Number.isNaN(vp)) { toast('Escribe solo el número, por ejemplo 80 o 12.50.'); ic.value = enInput(d.cobro); ip.value = enInput(d.pasaje); return; }
    if (vc !== d.cobro || vp !== d.pasaje) dlg._c = guardarPlata(c, vc === b.cobro ? undefined : vc, vp === b.pasaje ? undefined : vp);
    pintarPlata();
  }

  function abrirCita(o = {}) {
    const c = o.c || null;
    const f = c ? c.fecha : esF(o.f) ? o.f : st.vista === 'dia' ? st.dia : st.vista === 'mes' ? diaSel() : (lunes(hoy()) === st.sem ? hoy() : st.sem);
    const h = c ? c.hora : esH(o.h) ? o.h : '';
    const act = [...P.values()].filter(p => p.activo).sort(porNombre);
    const sel = c ? c.pid : (o.pid || (act.length ? '' : '+'));
    dlg.dataset.tipo = 'cita'; dlg._c = c;
    dlg.innerHTML = `<form class="dlg" novalidate>
      <header><h2>${c ? 'Mover o editar cita' : 'Nueva cita'}</h2><button type="button" class="x" data-cerrar aria-label="Cerrar">×</button></header>
      ${c ? `<p class="cuando" style="${tinte(P.get(c.pid)?.color)}"><span class="dot"></span><b>${esc(nom(c))}</b></p>` : `<label class="f">Paciente<select id="c-pac">${act.length ? `<option value=""${sel ? '' : ' selected'} disabled>Elige un paciente</option>` : ''}${act.map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(p.nombre)}</option>`).join('')}<option value="+"${sel === '+' ? ' selected' : ''}>+ Paciente nuevo…</option></select></label>
      <label class="f" id="c-nuevo-l"${sel === '+' ? '' : ' hidden'}>Nombre del paciente nuevo<input id="c-nuevo" autocomplete="off"></label>`}
      <div class="g3"><label class="f">Fecha<input type="date" id="c-fecha" value="${f}"></label><label class="f">Hora<input type="time" id="c-hora" value="${h}"></label><label class="f">Duración<select id="c-dur">${durOpts(c ? c.dur : durPac(sel) || durDef())}</select></label></div>
      ${c ? '' : `<fieldset><legend>¿Se repite?</legend>
        <div class="chips"><label><input type="radio" name="c-rep" value="una" checked><span>Solo esta vez</span></label><label><input type="radio" name="c-rep" value="sem"><span>Todas las semanas</span></label></div>
        <div id="c-dias" hidden><p class="m" id="c-plan"></p><div class="chips">${DIAS.map((d, i) => `<label><input type="checkbox" id="c-d${i + 1}" value="${i + 1}"><span>${d}</span></label>`).join('')}</div></div>
      </fieldset>`}
      <label class="f">Nota<textarea id="c-nota" rows="2" placeholder="Opcional">${esc(c?.nota || '')}</textarea></label>
      <footer><span class="sp"></span><button type="button" class="btn" data-cerrar>Cancelar</button><button type="submit" class="btn pri">Guardar</button></footer>
    </form>`;
    infoPlan();
    abrir();
  }
  function infoPlan() {
    const el = $('#c-plan', dlg); if (!el) return;
    const p = P.get($('#c-pac', dlg)?.value || ''), h = p && planHoy(p);
    el.textContent = h && h.dias.length ? `Su horario fijo ahora: ${h.dias.map(s => `${DIAS[s.d - 1]} ${h12(s.hora)}`).join(', ')}. Marca los días que quieres agregar o cambiar a esta hora.` : 'Marca los días en que viene a esta hora. Quedan guardados en su horario fijo.';
  }
  function guardarCita() {
    const c0 = dlg._c;
    const f = $('#c-fecha', dlg).value, h = $('#c-hora', dlg).value, dur = clampDur($('#c-dur', dlg).value), nota = $('#c-nota', dlg).value.trim();
    let pid = c0 ? c0.pid : $('#c-pac', dlg).value;
    if (!c0 && !pid) return err('#c-pac', 'Elige un paciente.');
    const nuevoNom = pid === '+' ? $('#c-nuevo', dlg).value.trim() : '';
    if (pid === '+' && !nuevoNom) return err('#c-nuevo', 'Escribe el nombre del paciente.');
    if (!esF(f)) return err('#c-fecha', 'Elige la fecha.');
    if (!esH(h)) return err('#c-hora', 'Elige la hora.');
    LS.set('agenda-dur', String(dur));
    if (c0) {
      const mismo = f === c0.fecha && h === c0.hora;
      dlg.close();
      aplicar(cambiosMover(c0, f, h, { dur, nota }), mismo ? `Cita de ${nom(c0)} actualizada` : `Cita de ${nom(c0)} movida al ${DIASL[dow(f) - 1]} ${pd(f).getDate()}, ${h12(h)}`);
      seguir(f); render();
      return;
    }
    const cambios = [];
    let p = P.get(pid);
    if (pid === '+') { p = { id: nid('p'), nombre: nuevoNom, nac: '', apo: '', tel: '', distrito: '', dir: '', motivo: '', notas: '', color: colorLibre(), activo: true, alta: '', creado: hoy(), horarios: [], precios: [] }; pid = p.id; }
    if (!p) return err('#c-pac', 'Elige un paciente.');
    const rep = dlg.querySelector('[name=c-rep]:checked')?.value === 'sem';
    if (rep) {
      const ds = $$('#c-dias input:checked', dlg).map(i => +i.value);
      if (!ds.length) return err('#c-d' + dow(f), 'Marca al menos un día.');
      const base = (planHoy(p, f)?.dias || []).filter(s => !ds.includes(s.d)).map(s => ({ ...s }));
      const dias = [...base, ...ds.map(d => ({ d, hora: h, dur }))].sort((a, b) => a.d - b.d);
      const np = { ...clone(p), activo: true, alta: '' };
      np.horarios = recortar(np, dias, f);
      cambios.push({ id: pid, val: np }, ...limpiarFuturas(pid, f));
      if (nota && ds.includes(dow(f))) { const id = rid(pid, f, h); cambios.push({ wk: lunes(f), id, val: full({ id, pid, nombre: p.nombre, fecha: f, hora: h, dur, nota, of: f, oh: h }) }); }
      dlg.close();
      aplicar(cambios, `Horario fijo de ${p.nombre}: ${dias.map(s => DIAS[s.d - 1]).join(', ')}`);
    } else {
      if (!P.has(pid)) cambios.push({ id: pid, val: p });
      const id = nid('c');
      cambios.push({ wk: lunes(f), id, val: full({ id, pid, nombre: p.nombre, fecha: f, hora: h, dur, nota }) });
      dlg.close();
      aplicar(cambios, `Cita de ${p.nombre}: ${fCorta(f)}, ${h12(h)}`);
    }
    seguir(f); render();
  }

  const firma = ds => ds.slice().sort((a, b) => a.d - b.d).map(s => `${s.d}@${s.hora}@${s.dur}`).join('|');
  const leerDias = () => [1, 2, 3, 4, 5, 6, 7].filter(d => $('#p-d' + d, dlg)?.checked).map(d => ({ d, hora: $('#p-h' + d, dlg).value, dur: clampDur($('#p-m' + d, dlg).value) }));
  function revisarPlan() { const l = $('#p-desde-l', dlg); if (l) l.hidden = firma(leerDias()) === dlg.dataset.firma; }
  /* si cambia un precio que ya existía, pregunta si vale desde hoy o también para lo anterior */
  function revisarPrecio() {
    const w = $('#p-pdesde', dlg); if (!w) return;
    w.hidden = !tienePrecio(P.get(dlg.dataset.pid)) || `${leerMonto($('#p-cobro', dlg).value)}|${leerMonto($('#p-pasaje', dlg).value)}` === dlg.dataset.precio;
  }
  function ultimaHora() { for (let d = 1; d <= 7; d++) { const i = $('#p-d' + d, dlg), h = $('#p-h' + d, dlg); if (i?.checked && esH(h.value)) return h.value; } return '09:00'; }

  function abrirPac(p0) {
    const nuevo = !p0;
    const p = p0 || { id: nid('p'), nombre: '', nac: '', apo: '', tel: '', distrito: '', dir: '', motivo: '', notas: '', color: colorLibre(), activo: true, alta: '', horarios: [], precios: [] };
    const h0 = planHoy(p), dias = new Map((h0?.dias || []).map(s => [s.d, s]));
    const t = hoy(), desde = h0 && h0.desde > t ? h0.desde : t, pago = precioEn(p, t);
    dlg.dataset.tipo = 'pac'; dlg.dataset.pid = p.id; dlg.dataset.firma = firma(h0?.dias || []); dlg.dataset.precio = `${pago.cobro}|${pago.pasaje}`; dlg._c = null;
    dlg.innerHTML = `<form class="dlg" novalidate>
      <header><h2>${nuevo ? 'Nuevo paciente' : 'Editar paciente'}</h2><button type="button" class="x" data-cerrar aria-label="Cerrar">×</button></header>
      ${p.activo ? '' : `<p class="alerta">Dado de alta${p.alta ? ' el ' + fCorta(p.alta) : ''}.<button type="button" class="btn sm" data-reactivar>Reactivar con su último horario</button></p>`}
      <label class="f">Nombre del niño o niña<input id="p-nombre" autocomplete="off" value="${esc(p.nombre)}"></label>
      <div class="g2">
        <label class="f">Fecha de nacimiento<input type="date" id="p-nac" value="${esc(p.nac)}"></label>
        <label class="f">Mamá, papá o apoderado<input id="p-apo" autocomplete="off" value="${esc(p.apo)}"></label>
        <label class="f">Celular (WhatsApp)<input type="tel" id="p-tel" inputmode="tel" autocomplete="off" value="${esc(p.tel)}"></label>
        <label class="f">Distrito<input id="p-dis" autocomplete="off" value="${esc(p.distrito)}"></label>
      </div>
      <label class="f">Dirección y referencia<input id="p-dir" autocomplete="off" value="${esc(p.dir)}"></label>
      <label class="f">Motivo o diagnóstico<input id="p-mot" autocomplete="off" value="${esc(p.motivo)}"></label>
      ${p.activo ? `<fieldset><legend>Días de terapia <span>(se repiten cada semana)</span></legend>
        <div class="chips">${DIAS.map((d, i) => `<label><input type="checkbox" id="p-d${i + 1}" data-d="${i + 1}"${dias.has(i + 1) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div>
        <div class="filas">${DIASL.map((d, i) => { const s = dias.get(i + 1); return `<div class="fila" id="p-f${i + 1}"${s ? '' : ' hidden'}><span>${cap(d)}</span><input type="time" id="p-h${i + 1}" value="${s ? s.hora : ''}" aria-label="Hora del ${d}"><select id="p-m${i + 1}" aria-label="Duración del ${d}">${durOpts(s ? s.dur : durDef())}</select></div>`; }).join('')}</div>
        <label class="f" id="p-desde-l" hidden>Este horario empieza el<input type="date" id="p-desde" value="${desde}"></label>
      </fieldset>` : ''}
      <fieldset><legend>Pago <span>(por cada sesión)</span></legend>
        <div class="g2">
          <label class="f">Te pagan<span class="sol"><i>S/</i><input id="p-cobro" inputmode="decimal" autocomplete="off" placeholder="0" value="${enInput(pago.cobro)}"></span></label>
          <label class="f">Pasaje que gastas<span class="sol"><i>S/</i><input id="p-pasaje" inputmode="decimal" autocomplete="off" placeholder="0" value="${enInput(pago.pasaje)}"></span></label>
        </div>
        <div class="f" id="p-pdesde" hidden>¿Desde cuándo vale el precio nuevo?<div class="chips"><label><input type="radio" name="p-pdesde" value="hoy" checked><span>Desde hoy</span></label><label><input type="radio" name="p-pdesde" value="todo"><span>También para las sesiones pasadas</span></label></div></div>
      </fieldset>
      <label class="f">Notas<textarea id="p-notas" rows="2" placeholder="Opcional">${esc(p.notas)}</textarea></label>
      <fieldset><legend>Color en la agenda</legend><div class="sw">${COLORES.map((c, i) => `<label><input type="radio" name="p-color" value="${c}"${c === p.color ? ' checked' : ''} aria-label="Color ${i + 1}"><span style="background:${c}"></span></label>`).join('')}</div></fieldset>
      <footer>${nuevo ? '' : `<button type="button" class="btn link peligro" data-eliminar>Eliminar</button>${p.activo ? '<button type="button" class="btn link" data-alta>Dar de alta</button>' : ''}`}<span class="sp"></span><button type="button" class="btn" data-cerrar>Cancelar</button><button type="submit" class="btn pri">Guardar</button></footer>
    </form>`;
    abrir();
    if (nuevo) $('#p-nombre', dlg).focus();
  }
  function guardarPac() {
    const id = dlg.dataset.pid, prev = P.get(id), nuevo = !prev;
    const val = s => ($(s, dlg)?.value || '').trim();
    const nombre = val('#p-nombre');
    if (!nombre) return err('#p-nombre', 'Escribe el nombre del paciente.');
    const p = { ...(prev ? clone(prev) : { id, activo: true, alta: '', creado: hoy(), horarios: [], precios: [] }), nombre, nac: esF(val('#p-nac')) ? val('#p-nac') : '', apo: val('#p-apo'), tel: val('#p-tel'), distrito: val('#p-dis'), dir: val('#p-dir'), motivo: val('#p-mot'), notas: val('#p-notas'), color: dlg.querySelector('[name=p-color]:checked')?.value || prev?.color || COLORES[0] };
    const vc = leerMonto(val('#p-cobro')), vp = leerMonto(val('#p-pasaje'));
    if (Number.isNaN(vc)) return err('#p-cobro', 'Escribe solo el número, por ejemplo 80 o 12.50.');
    if (Number.isNaN(vp)) return err('#p-pasaje', 'Escribe solo el número, por ejemplo 8 o 12.50.');
    if (`${vc}|${vp}` !== dlg.dataset.precio) {
      const todo = !tienePrecio(prev) || dlg.querySelector('[name=p-pdesde]:checked')?.value === 'todo';
      p.precios = todo ? [{ desde: '', cobro: vc, pasaje: vp }] : conPrecioDesde(p.precios || [], hoy(), vc, vp);
    }
    const cambios = [];
    if (p.activo && $('#p-d1', dlg)) {
      const dias = leerDias(), falta = dias.find(s => !esH(s.hora));
      if (falta) return err('#p-h' + falta.d, `Falta la hora del ${DIASL[falta.d - 1]}.`);
      if (firma(dias) !== dlg.dataset.firma) {
        const desde = esF(val('#p-desde')) ? val('#p-desde') : hoy();
        p.horarios = recortar(p, dias, desde);
        cambios.push(...limpiarFuturas(id, desde));
      }
    }
    cambios.unshift({ id, val: p });
    dlg.close();
    aplicar(cambios, nuevo ? `${nombre} ya está en tu agenda` : `Se guardaron los datos de ${nombre}`);
  }
  function darAlta(id) {
    const p = clone(P.get(id)); if (!p) return;
    const t = hoy();
    p.activo = false; p.alta = t; p.horarios = recortar(p, [], addD(t, 1));
    dlg.close();
    aplicar([{ id, val: p }, ...futurasPend(id, addD(t, 1))], `Alta registrada: ${p.nombre}`);
  }
  function reactivar(id) {
    const p = clone(P.get(id)); if (!p) return;
    const ult = p.horarios.slice().sort((a, b) => a.desde.localeCompare(b.desde)).pop();
    p.activo = true; p.alta = '';
    if (ult && ult.dias.length) p.horarios = recortar(p, ult.dias.map(s => ({ ...s })), hoy());
    dlg.close();
    aplicar([{ id, val: p }], `${p.nombre} vuelve a tu agenda`);
  }
  function eliminarPac(id) {
    const p = P.get(id); if (!p) return;
    dlg.close();
    aplicar([{ id, val: null }, ...futurasPend(id, hoy())], `Se eliminó a ${p.nombre}`);
  }

  async function copiarTexto(txt, titulo, listo) {
    try { await navigator.clipboard.writeText(txt); toast(listo); }
    catch {
      dlg.dataset.tipo = 'texto'; dlg._c = null;
      dlg.innerHTML = `<div class="dlg"><header><h2>${esc(titulo)}</h2><button type="button" class="x" data-cerrar aria-label="Cerrar">×</button></header><p class="m">Selecciona el texto y cópialo.</p><textarea id="t-lista" rows="8" readonly>${esc(txt)}</textarea></div>`;
      abrir(); $('#t-lista', dlg).select();
    }
  }
  function copiarDia() {
    const items = itemsDia(st.dia).filter(c => c.estado !== 'cancelada');
    const txt = [cap(fLarga(st.dia)), ...items.map(c => { const p = P.get(c.pid); return `${h12(c.hora)} – ${nom(c)}${p ? [p.dir, p.distrito].filter(Boolean).map(x => ', ' + x).join('') : ''}${p?.tel ? ' · ' + p.tel : ''}`; })].join('\n');
    return copiarTexto(txt, 'Lista del día', 'Lista del día copiada.');
  }
  function copiarMes() {
    const { tot, grupos } = cuentasMes(st.mes), S = x => soles(x / 100);
    const txt = [`Cuentas de ${mesTxt(st.mes)}`, `Cobrado: ${S(tot.cobro)} (${sesTxt(tot.n)})`, `Pasajes: ${S(tot.pasaje)}`, `Te queda: ${S(tot.cobro - tot.pasaje)}`, '',
      ...grupos.filter(g => g.n).map(g => `${g.nombre}: ${sesTxt(g.n)} · ${S(g.cobro)}${g.pasaje ? ` (pasajes ${S(g.pasaje)})` : ''}`)].join('\n');
    return copiarTexto(txt.trim(), 'Resumen del mes', 'Resumen del mes copiado.');
  }

  /* ---------- eventos ---------- */
  const acciones = { nuevoPac: () => abrirPac(null), nuevaCita: () => abrirCita(), copiar: copiarDia, copiarMes, marcarTodas: marcarSinMarcar };
  raiz.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('dialog') || !t.closest('#main, #vacio')) return;
    if (Date.now() - soltado < 350) return;
    if (t.closest('a')) return;
    let x;
    if ((x = t.closest('[data-accion]'))) { if (st.listo) acciones[x.dataset.accion]?.(); return; }
    if ((x = t.closest('[data-ir]'))) { st.dia = x.dataset.ir; st.sem = lunes(st.dia); st.mes = st.dia.slice(0, 7); ver('dia'); window.scrollTo(0, 0); return; }
    if ((x = t.closest('[data-dia]'))) { seguir(x.dataset.dia); render(); return; }
    if ((x = t.closest('[data-add]'))) { abrirCita({ f: x.dataset.add }); return; }
    if ((x = t.closest('[data-st]'))) { const k = x.closest('[data-id]'), c = k && buscar(k.dataset.id, k.dataset.f); if (c) cambiarEstado(c, c.estado === x.dataset.st ? 'pendiente' : x.dataset.st); return; }
    if ((x = t.closest('[data-id]'))) { const c = buscar(x.dataset.id, x.dataset.f); if (c) abrirVer(c); return; }
    if ((x = t.closest('[data-pid]'))) { const p = P.get(x.dataset.pid); if (p) abrirPac(p); return; }
    if ((x = t.closest('[data-nueva]'))) { abrirCita({ f: x.dataset.nueva }); return; }
    if ((x = t.closest('.col'))) {
      const r = x.getBoundingClientRect(), m = st.ini * 60 + Math.floor((e.clientY - r.top) / H * 2) * 30;
      abrirCita({ f: x.dataset.f, h: hhmm(Math.min(Math.max(m, 0), 23 * 60 + 30)) });
    }
  }, on);

  /* arrastrar una cita con el mouse: en la semana cambia el día y la hora; en el mes, solo el día */
  main.addEventListener('pointerdown', e => {
    const ev = e.target.closest('.ev, .me');
    if (!ev || e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { mes: ev.classList.contains('me'), ev, col: ev.closest('.col'), x: e.clientX, y: e.clientY, off: e.clientY - ev.getBoundingClientRect().top, mov: false, id: ev.dataset.id, f: ev.dataset.f, dest: null, celda: null };
    try { ev.setPointerCapture(e.pointerId); } catch { /* el puntero ya se soltó */ }
  }, on);
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.mov && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.mov = true;
    drag.ev.classList.add('arr');
    if (drag.mes) {
      drag.ev.style.transform = `translate(${e.clientX - drag.x}px,${e.clientY - drag.y}px)`;
      const celda = document.elementFromPoint(e.clientX, e.clientY)?.closest('.md') || null;
      if (celda !== drag.celda) { drag.celda?.classList.remove('sobre'); celda?.classList.add('sobre'); drag.celda = celda; }
      drag.dest = celda ? { f: celda.dataset.f, h: '' } : null;
      return;
    }
    const cols = $$('.col', main);
    const col = cols.find(c => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; }) || drag.dcol || drag.col;
    drag.dcol = col;
    const rc = col.getBoundingClientRect(), r0 = drag.col.getBoundingClientRect();
    const m = Math.min(Math.max(st.ini * 60 + Math.round((e.clientY - drag.off - rc.top) / H * 4) * 15, 0), 24 * 60 - 15);
    drag.dest = { f: col.dataset.f, h: hhmm(m) };
    drag.ev.style.transform = `translate(${rc.left - r0.left}px,${(m - st.ini * 60) / 60 * H - parseFloat(drag.ev.style.top)}px)`;
    const s = $('small', drag.ev); if (s) s.textContent = `${fCorta(drag.dest.f)} · ${h12(drag.dest.h)}`;
  }, on);
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.mov) {
      soltado = Date.now();
      // En el mes se suelta sobre un día y la cita conserva su hora.
      const c = buscar(d.id, d.f), dest = c && d.dest ? { f: d.dest.f, h: d.dest.h || c.hora } : null;
      if (dest && (dest.f !== c.fecha || dest.h !== c.hora)) { mover(c, dest.f, dest.h); return; }
      render(); return;
    }
    if (pend) { pend = false; render(); }
  }, on);
  const soltar = () => { if (drag) { drag = null; render(); } };
  window.addEventListener('pointercancel', soltar, on);
  window.addEventListener('blur', soltar, on);

  dlg.addEventListener('click', e => {
    const t = e.target; let x;
    if (t.closest('[data-cerrar]')) { dlg.close(); return; }
    const c = dlg._c;
    if ((x = t.closest('[data-est]')) && c) { dlg._c = cambiarEstado(c, x.dataset.est, true); $$('[data-est]', dlg).forEach(b => b.setAttribute('aria-pressed', b === x)); pintarPlata(); return; }
    if (t.closest('[data-normal]') && c) { dlg._c = guardarPlata(c, undefined, undefined); pintarPlata(); return; }
    if (t.closest('[data-editar]') && c) { notaPendiente(); plataPendiente(); abrirCita({ c: dlg._c }); return; }
    if (t.closest('[data-verpac]') && c) { notaPendiente(); plataPendiente(); const p = P.get(c.pid); if (p) abrirPac(p); return; }
    if (t.closest('[data-quitar]') && c) { const msg = c.id.startsWith('r-') ? `Se quitó la cita de ${nom(c)} del ${fCorta(c.fecha)}` : `Se eliminó la cita de ${nom(c)}`; dlg._c = null; dlg.close(); aplicar(cambiosQuitar(c), msg); return; }
    if (t.closest('[data-alta]')) { darAlta(dlg.dataset.pid); return; }
    if (t.closest('[data-reactivar]')) { reactivar(dlg.dataset.pid); return; }
    if ((x = t.closest('[data-eliminar]'))) { if (x.dataset.ok) eliminarPac(dlg.dataset.pid); else { x.dataset.ok = '1'; x.textContent = '¿Eliminar? Toca otra vez'; } }
  }, on);
  dlg.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'c-pac') {
      $('#c-nuevo-l', dlg).hidden = t.value !== '+';
      if (t.value === '+') $('#c-nuevo', dlg).focus(); else { const d = durPac(t.value); if (d) $('#c-dur', dlg).innerHTML = durOpts(d); }
      infoPlan();
    } else if (t.name === 'c-rep') {
      const sem = t.value === 'sem';
      $('#c-dias', dlg).hidden = !sem;
      const f = $('#c-fecha', dlg).value;
      if (sem && esF(f) && !$$('#c-dias input:checked', dlg).length) $('#c-d' + dow(f), dlg).checked = true;
    } else if (t.dataset.d) {
      const d = t.dataset.d, h = $('#p-h' + d, dlg);
      $('#p-f' + d, dlg).hidden = !t.checked;
      if (t.checked && !h.value) h.value = ultimaHora();
      revisarPlan();
    } else if (/^p-[hm]\d$/.test(t.id)) revisarPlan();
    else if (t.id === 'd-nota') notaPendiente();
    else if (t.id === 'd-cobro' || t.id === 'd-pasaje') plataPendiente();
  }, on);
  dlg.addEventListener('submit', e => { e.preventDefault(); if (dlg.dataset.tipo === 'cita') guardarCita(); else if (dlg.dataset.tipo === 'pac') guardarPac(); }, on);
  dlg.addEventListener('input', e => { if (e.target.id === 'p-cobro' || e.target.id === 'p-pasaje') revisarPrecio(); }, on);
  dlg.addEventListener('close', () => { notaPendiente(); plataPendiente(); dlg.dataset.tipo = ''; dlg._c = null; }, on);

  $('#prev').onclick = () => paso(-1);
  $('#next').onclick = () => paso(1);
  $('#hoy').onclick = irHoy;
  $('#ir').onchange = e => { const f = e.target.value; if (!esF(f)) return; if (porMes(st.vista)) st.mes = f.slice(0, 7); if (st.vista !== 'cuentas') { st.dia = f; st.sem = lunes(f); } render(); };
  $('#nuevaCita').onclick = () => abrirCita();
  $('#nuevoPac').onclick = () => abrirPac(null);
  $('#buscar').oninput = e => { st.q = e.target.value; render(); };
  $$('.tabs button').forEach(b => { b.onclick = () => ver(b.dataset.v); });
  window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VISTAS.includes(v) && v !== st.vista) ver(v); }, on);
  window.addEventListener('keydown', e => {
    if (dlg.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea')) return;
    if (e.key === 'ArrowLeft' && st.vista !== 'pacientes') paso(-1);
    else if (e.key === 'ArrowRight' && st.vista !== 'pacientes') paso(1);
  }, on);
  mqAng.addEventListener?.('change', render, on);
  /* recuerda qué pacientes dejaste abiertos en las cuentas, para cuando la vista se vuelve a dibujar */
  main.addEventListener('toggle', e => { const d = e.target; if (d.matches?.('details[data-g]')) { if (d.open) st.abiertos.add(d.dataset.g); else st.abiertos.delete(d.dataset.g); } }, { capture: true, signal: ac.signal });
  const tic = setInterval(() => { if (!dlg.open && !drag && st.vista !== 'pacientes' && document.visibilityState === 'visible' && !main.contains(document.activeElement)) render(); }, 60000);

  /* ---------- arranque ---------- */
  let reloj = 0;
  function conectar() {
    const sinConexion = () => aviso(st.listo ? 'Sin conexión: lo que ves puede estar desactualizado. Seguimos intentando.' : 'Todavía no se puede conectar con la agenda. Revisa tu internet: seguimos intentando.');
    reloj = setTimeout(() => { if (!st.fresco) sinConexion(); }, 10000);
    almacen.escuchar(({ pacientes, semanas, fresco }) => {
      P.clear();
      for (const [id, v] of pacientes) if (v && typeof v === 'object') P.set(id, limpiaP(v, id));
      W.clear();
      for (const [wk, v] of semanas) if (esF(wk)) W.set(wk, { citas: v && v.citas && typeof v.citas === 'object' ? v.citas : {} });
      st.listo = true;
      st.modo = 'nube';
      st.fresco = fresco;
      if (fresco) { clearTimeout(reloj); aviso(''); }
      render();
    }, e => {
      clearTimeout(reloj);
      st.fresco = false;
      if (e && e.status === 401) aviso('Tu sesión terminó: toca «Salir» y vuelve a entrar.');
      else if (e && /^(PGRST20[25]|42P01|42883)$/.test(e.code || '')) { st.modo = 'error'; aviso('La agenda todavía no está activada en la base de datos.'); }
      else sinConexion();
      if (!st.listo) render();
    });
  }

  const h0 = location.hash.slice(1), guardada = LS.get('agenda-vista');
  st.vista = VISTAS.includes(h0) ? h0 : VISTAS.includes(guardada) ? guardada : mqAng.matches ? 'dia' : 'semana';
  $('#quien').textContent = correo ? `Entraste como ${correo}` : '';
  $('#salir').onclick = () => {
    const b = $('#salir');
    b.disabled = true;
    Promise.resolve().then(salir).catch(() => { b.disabled = false; toast('No se pudo cerrar la sesión. Inténtalo otra vez.'); });
  };
  render();
  conectar();

  return () => {
    ac.abort();
    clearInterval(tic);
    clearTimeout(tT);
    clearTimeout(reloj);
    almacen.cerrar();
  };
}

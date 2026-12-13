/* ==========================================================================
   Tito Restaurant · Utilidades compartidas por todas las pantallas
   ========================================================================== */
const T = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
  const pad = (n, l = 3) => String(n).padStart(l, '0');

  /* ---------- Fechas (siempre en hora local) ---------- */
  const parse = s => (s instanceof Date ? s : new Date(String(s).length === 10 ? s + 'T00:00:00' : s));
  const hora = s => parse(s).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  const fecha = s => parse(s).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
  const fechaLarga = s => parse(s).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
  const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`; };
  const isoDe = d => `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
  const segundosDesde = s => Math.max(0, Math.floor((Date.now() - parse(s).getTime()) / 1000));
  const minutosDesde = s => Math.floor(segundosDesde(s) / 60);
  const reloj = seg => `${pad(Math.floor(seg / 60), 2)}:${pad(seg % 60, 2)}`;
  const hace = s => { const m = minutosDesde(s); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : `hace ${Math.floor(m / 60)} h ${m % 60} min`; };

  /* ---------- Iconos (trazos propios, estilo lineal) ---------- */
  const P = {
    burger: '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3 14h18"/><path d="M4 17h16a0 0 0 0 1 0 0 3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    bank: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    table: '<path d="M3 8h18M5 8v11M19 8v11M8 8v6h8V8"/>',
    chef: '<path d="M7 14.5V20h10v-5.5"/><path d="M7 14.5A4 4 0 0 1 6.5 6.7 5 5 0 0 1 12 4a5 5 0 0 1 5.5 2.7 4 4 0 0 1-.5 7.8z"/><path d="M7 17h10"/>',
    tray: '<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6M10 6h4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    box: '<path d="m3 7 9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0V21a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14.1H2.8a2 2 0 1 1 0-4H3a1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h11"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
    bellOff: '<path d="M6 16V11a6 6 0 0 1 9.2-5M18 11v5l1.5 2H8M10 20a2 2 0 0 0 4 0M3 3l18 18"/>',
    printer: '<path d="M7 9V3h10v6M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    qr: '<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><path d="M14.5 14.5h2v2h-2zM18.5 18.5h2v2h-2zM18.5 14.5h2M14.5 18.5v2"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M4 20h16"/>',
    alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5"/>',
    note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8.5 9h7M8.5 12.5h5"/>',
    play: '<path d="M7 5v14l12-7z"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    eye: '<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/><path d="M9 8.5c0 3 2.5 6 6 6.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', cart: '<path d="M3 4h2.5l2.2 11h10.8l2-8H6.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  };
  const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  const logo = (size = 40) => `<img class="brand-mark" src="/static/img/logo.png" width="${size}" height="${size}" alt="">`;

  /* ---------- Ilustraciones por categoría (cuando el producto no tiene foto) ---------- */
  const ART = {
    hamburguesas: '<svg viewBox="0 0 120 90"><path d="M14 44C14 22 36 10 60 10s46 12 46 34z" fill="#e89a2c"/><g fill="#fbe3b0"><ellipse cx="40" cy="24" rx="3.5" ry="2"/><ellipse cx="60" cy="18" rx="3.5" ry="2"/><ellipse cx="80" cy="25" rx="3.5" ry="2"/><ellipse cx="52" cy="32" rx="3.5" ry="2"/><ellipse cx="70" cy="33" rx="3.5" ry="2"/></g><path d="M10 46h100l-9 9-9-6-9 6-9-6-9 6-9-6-9 6-9-6-9 6-9-6z" fill="#6fae45"/><path d="M12 54h96v5l-48 6-48-6z" fill="#f6c431"/><rect x="10" y="58" width="100" height="12" rx="6" fill="#5b2c16"/><path d="M12 72h96c0 7-5 11-13 11H25c-8 0-13-4-13-11z" fill="#e89a2c"/></svg>',
    cortes: '<svg viewBox="0 0 120 90"><path d="M20 50c0-22 22-36 46-34 22 2 36 16 34 32-2 18-24 28-48 26C32 72 20 64 20 50z" fill="#8a2f1f"/><path d="M28 50c0-17 18-28 38-26 17 2 28 12 26 24-2 14-20 21-39 19-15-1-25-8-25-17z" fill="#b84a2e"/><path d="M40 34l38 26M34 46l38 24M52 28l34 24" stroke="#5b1d12" stroke-width="5" stroke-linecap="round"/><ellipse cx="72" cy="44" rx="9" ry="6" fill="#f0d9c0"/></svg>',
    alitas: '<svg viewBox="0 0 120 90"><path d="M24 62c-6-14 4-30 20-34 14-4 24 6 22 18-2 10-10 12-14 20-4 7-22 8-28-4z" fill="#c4581f"/><path d="M58 58c-2-14 10-26 26-26 14 0 22 12 18 22-3 9-12 9-17 16-5 6-25 4-27-12z" fill="#d86a26"/><path d="M30 52c4-6 10-10 18-11M66 50c4-6 10-9 18-9" stroke="#8a3410" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="80" rx="44" ry="5" fill="#000" opacity=".25"/></svg>',
    parrilla: '<svg viewBox="0 0 120 90"><g stroke="#7a6a5c" stroke-width="4"><path d="M14 44h92M14 56h92M14 68h92"/></g><rect x="22" y="36" width="44" height="14" rx="7" fill="#9c3b22"/><rect x="58" y="50" width="46" height="12" rx="6" fill="#b85230"/><rect x="18" y="60" width="40" height="11" rx="5.5" fill="#a5452a"/><path d="M28 30c2-8 8-10 6-18M60 28c2-8 8-10 6-18M90 34c2-8 8-10 6-18" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></svg>',
    promociones: '<svg viewBox="0 0 120 90"><path d="M8 48C8 32 24 24 40 24s32 8 32 24z" fill="#e89a2c"/><path d="M6 50h68l-5 5H11z" fill="#6fae45"/><rect x="7" y="55" width="66" height="9" rx="4.5" fill="#5b2c16"/><path d="M8 66h64c0 5-4 8-9 8H17c-5 0-9-3-9-8z" fill="#e89a2c"/><path d="M80 30h28l-4 50H84z" fill="#ff6b1a"/><path d="M84 30l3-12M92 30l1-15M100 30l2-11" stroke="#f6c431" stroke-width="5" stroke-linecap="round"/></svg>',
    extras: '<svg viewBox="0 0 120 90"><g stroke="#f6c431" stroke-width="7" stroke-linecap="round"><path d="M40 46 34 14M50 46l-2-34M60 46V12M70 46l3-32M80 46l6-28M32 48 22 22"/></g><path d="M26 42h68l-8 42H34z" fill="#ff6b1a"/><path d="M46 60a14 10 0 0 0 28 0" stroke="#1a0d04" stroke-width="4" fill="none"/></svg>',
    bebidas: '<svg viewBox="0 0 120 90"><path d="M64 6l-8 20" stroke="#f6eee5" stroke-width="4" stroke-linecap="round"/><path d="M38 22h44l-2 8H40z" fill="#3fbf7f"/><path d="M41 30h38l-6 54H47z" fill="#f6e98a" opacity=".9"/><path d="M43 46h34l-4 38H47z" fill="#e9d84a"/><circle cx="60" cy="58" r="8" fill="#9ccc3f" stroke="#f6eee5" stroke-width="2"/><path d="M60 50v16M52 58h16" stroke="#f6eee5" stroke-width="1.5"/></svg>',
  };
  Object.assign(ART, { especialidades: ART.cortes, asados: ART.parrilla, antojitos: ART.extras, limonadas: ART.bebidas });
  const art = cat => `<div class="art">${ART[cat] || ART.hamburguesas}</div>`;
  const foto = p => p.imagen ? `<img src="${esc(p.imagen)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'art',innerHTML:T.ART[${JSON.stringify(p.categoria)}]||T.ART.hamburguesas}))">` : art(p.categoria);

  /* ---------- API ---------- */
  async function api(path, { method = 'GET', body, raw } = {}) {
    const opt = { method, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
    if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    if (raw) { opt.body = raw; }
    let res;
    try { res = await fetch(path, opt); }
    catch (e) { setLive(false); throw new Error('Sin conexión con el servidor. Revisa la red del local.'); }
    setLive(true);
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !path.includes('/login') && !path.includes('/publico')) {
      location.href = '/login?volver=' + encodeURIComponent(location.pathname);
      throw new Error(data.error || 'Sesión terminada');
    }
    if (!res.ok) throw new Error(data.error || 'Ocurrió un error inesperado.');
    return data;
  }
  function setLive(ok) { const el = $('#live'); if (el) { el.classList.toggle('off', !ok); el.textContent = ok ? 'En línea' : 'Sin conexión'; } }

  /* ---------- Avisos ---------- */
  function toast(msg, tipo = 'ok', ms = 2600) {
    let box = $('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); }
    const el = document.createElement('div');
    el.className = 'toast ' + tipo;
    el.innerHTML = icon(tipo === 'bad' ? 'alert' : 'check') + `<span>${esc(msg)}</span>`;
    box.append(el);
    setTimeout(() => el.remove(), ms);
  }
  const fallo = e => toast(e.message || String(e), 'bad', 4200);

  /* ---------- Modales ---------- */
  function modal({ titulo, cuerpo = '', pie = '', ancho = false, alCerrar } = {}) {
    const d = document.createElement('dialog');
    d.className = 'modal' + (ancho ? ' wide' : '');
    d.innerHTML = `<div class="modal-head"><h3>${titulo}</h3><button class="btn btn-ghost icon-btn" data-x aria-label="Cerrar">${icon('x')}</button></div>
      <div class="modal-body">${cuerpo}</div>${pie ? `<div class="modal-foot">${pie}</div>` : ''}`;
    document.body.append(d);
    d.addEventListener('close', () => { alCerrar && alCerrar(); d.remove(); });
    d.addEventListener('click', e => { if (e.target.closest('[data-x]')) d.close(); });
    d.showModal();
    return d;
  }

  function confirmar(titulo, texto, { ok = 'Confirmar', peligro = false, pedir = '' } = {}) {
    return new Promise(res => {
      let valor = null;
      const d = modal({
        titulo: esc(titulo),
        cuerpo: `<p class="muted">${esc(texto)}</p>${pedir ? `<label class="field"><span>${esc(pedir)}</span><input class="input" id="cf-in" maxlength="140" required></label>` : ''}`,
        pie: `<button class="btn" data-x>Cancelar</button><button class="btn ${peligro ? 'btn-danger' : 'btn-primary'}" id="cf-ok">${esc(ok)}</button>`,
        alCerrar: () => res(valor),
      });
      const inp = $('#cf-in', d);
      inp && setTimeout(() => inp.focus(), 50);
      $('#cf-ok', d).onclick = () => {
        if (inp && !inp.value.trim()) { inp.focus(); return; }
        valor = inp ? inp.value.trim() : true;
        d.close();
      };
    });
  }

  /* ---------- Opciones del producto: vaso/jarra y sabores de alitas ---------- */
  // Devuelve { variante, sabores, nombre, precio } o null si se cancela.
  const precioLinea = (p, variante, sabores, extra) => {
    const v = (p.variantes || []).find(x => x.nombre === variante);
    return Math.round(((v ? v.precio : p.precio) + Math.max(0, (sabores?.length || 0) - (p.sabores_max || 0)) * (p.sabores_max ? extra : 0)) * 100) / 100;
  };
  const nombreLinea = (p, variante, promo) => p.nombre + (variante ? ' · ' + variante : '') + (promo && p.piezas_promo ? ` → ${p.piezas_promo} (promo)` : '');
  async function elegir(p, menu, previo = {}) {
    const extra = menu.precio_sabor_extra || 0, promo = !!menu.promo_alitas_hoy;
    let variante = previo.variante || '';
    if (p.variantes?.length) {
      variante = await new Promise(res => {
        let out = null;
        const d = modal({
          titulo: esc(p.nombre),
          cuerpo: `<div class="options" style="grid-template-columns:repeat(${p.variantes.length},minmax(0,1fr))">${p.variantes.map(v => `<button class="option big" data-v="${esc(v.nombre)}"><span style="font-size:17px">${esc(v.nombre)}</span><b class="num" style="color:var(--ember-2)">${money(v.precio)}</b></button>`).join('')}</div>`,
          alCerrar: () => res(out),
        });
        d.querySelector('.options').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { out = b.dataset.v; d.close(); } };
      });
      if (!variante) return null;
    }
    let sabores = [];
    if (p.sabores_max) {
      sabores = await new Promise(res => {
        let sel = [...(previo.sabores || [])], out = null;
        const piezas = promo && p.piezas_promo ? p.piezas_promo : p.piezas;
        const d = modal({
          titulo: esc(p.nombre),
          cuerpo: `${promo && p.piezas_promo ? `<div class="badge b-ember plain" style="justify-self:start">Promo de hoy: ${p.piezas_promo} alitas por el mismo precio</div>` : ''}
            <div class="row" style="justify-content:space-between"><span class="muted">${piezas} alitas · incluye ${p.sabores_max} sabor${p.sabores_max > 1 ? 'es' : ''}${extra ? ` · adicional ${money(extra)}` : ''}</span><b id="sb-c" class="num"></b></div>
            <div class="progress"><i id="sb-p"></i></div>
            <div class="options" id="sb-o">${menu.sabores.map(s => `<button type="button" class="option" data-s="${esc(s)}">${icon('flame', 'i-sm')}${esc(s)}</button>`).join('')}</div>`,
          pie: `<button class="btn" data-x>Cancelar</button><button class="btn btn-primary" id="sb-ok"></button>`,
          alCerrar: () => res(out),
        });
        const pintar = () => {
          $$('#sb-o .option', d).forEach(b => b.classList.toggle('on', sel.includes(b.dataset.s)));
          const ad = Math.max(0, sel.length - p.sabores_max);
          $('#sb-c', d).textContent = ad ? `${sel.length} sabores · ${ad} adicional${ad > 1 ? 'es' : ''}` : `${sel.length} / ${p.sabores_max}`;
          $('#sb-p', d).style.width = Math.min(100, sel.length / p.sabores_max * 100) + '%';
          $('#sb-ok', d).disabled = sel.length < p.sabores_min;
          $('#sb-ok', d).textContent = 'Agregar · ' + money(precioLinea(p, variante, sel, extra));
        };
        $('#sb-o', d).onclick = e => {
          const b = e.target.closest('[data-s]'); if (!b) return;
          const s = b.dataset.s;
          if (sel.includes(s)) sel = sel.filter(x => x !== s);
          else if (p.sabores_max === 1 && !extra) sel = [s];
          else if (sel.length < p.sabores_max || extra) sel.push(s);
          pintar();
        };
        $('#sb-ok', d).onclick = () => { out = sel; d.close(); };
        pintar();
      });
      if (!sabores) return null;
    }
    return { variante, sabores, nombre: nombreLinea(p, variante, promo), precio: precioLinea(p, variante, sabores, extra) };
  }

  /* ---------- Carrito compartido ---------- */
  function carrito(alCambiar) {
    const c = {
      lineas: [],
      clave: l => [l.producto_id, l.variante || '', (l.sabores || []).join(','), l.nota || ''].join('|'),
      agregar(p, sel = {}, cant = 1, nota = '') {
        const l = { producto_id: p.id, nombre: sel.nombre || p.nombre, precio: sel.precio ?? p.precio, variante: sel.variante || '', cantidad: cant, sabores: sel.sabores || [], nota, categoria: p.categoria };
        const ex = c.lineas.find(x => c.clave(x) === c.clave(l));
        ex ? ex.cantidad += cant : c.lineas.push(l);
        alCambiar();
      },
      mover(i, d) { const l = c.lineas[i]; if (!l) return; l.cantidad += d; if (l.cantidad <= 0) c.lineas.splice(i, 1); alCambiar(); },
      quitar(i) { c.lineas.splice(i, 1); alCambiar(); },
      vaciar() { c.lineas = []; alCambiar(); },
      total: () => c.lineas.reduce((a, l) => a + l.precio * l.cantidad, 0),
      unidades: () => c.lineas.reduce((a, l) => a + l.cantidad, 0),
      cuantos: id => c.lineas.filter(l => l.producto_id === id).reduce((a, l) => a + l.cantidad, 0),
      paraEnviar: () => c.lineas.map(l => ({ producto_id: l.producto_id, cantidad: l.cantidad, variante: l.variante || '', sabores: l.sabores, nota: l.nota })),
      html: (editable = true) => c.lineas.map((l, i) => `<div class="cart-line">
          <div class="n">${esc(l.nombre)}</div><div class="p">${money(l.precio * l.cantidad)}</div>
          ${l.sabores?.length || l.nota ? `<div class="x">${esc([l.sabores?.join(', '), l.nota].filter(Boolean).join(' · '))}</div>` : ''}
          ${editable ? `<div class="ctl"><div class="stepper"><button data-c="-" data-i="${i}" aria-label="Quitar uno">${icon('minus', 'i-sm')}</button><b>${l.cantidad}</b><button data-c="+" data-i="${i}" aria-label="Agregar uno">${icon('plus', 'i-sm')}</button></div>
          <button class="btn btn-ghost btn-sm" data-c="nota" data-i="${i}">${icon('note', 'i-sm')}${l.nota ? 'Editar nota' : 'Nota'}</button>
          <button class="btn btn-ghost btn-sm icon-btn" data-c="x" data-i="${i}" aria-label="Quitar" style="margin-inline-start:auto">${icon('trash', 'i-sm')}</button></div>` : `<div class="x">${l.cantidad} × ${money(l.precio)}</div>`}
        </div>`).join(''),
      async manejar(e) {
        const b = e.target.closest('[data-c]'); if (!b) return;
        const i = +b.dataset.i, a = b.dataset.c;
        if (a === '+') c.mover(i, 1);
        if (a === '-') c.mover(i, -1);
        if (a === 'x') c.quitar(i);
        if (a === 'nota') {
          const l = c.lineas[i];
          const d = modal({ titulo: 'Nota para cocina', cuerpo: `<p class="muted">${esc(l.nombre)}</p><textarea class="textarea" id="nt" maxlength="140" placeholder="Ej.: término medio, sin cebolla, salsa aparte">${esc(l.nota)}</textarea>`, pie: `<button class="btn" data-x>Cancelar</button><button class="btn btn-primary" id="nt-ok">Guardar</button>` });
          setTimeout(() => $('#nt', d).focus(), 50);
          $('#nt-ok', d).onclick = () => { l.nota = $('#nt', d).value.trim(); d.close(); alCambiar(); };
        }
      },
    };
    return c;
  }

  /* ---------- Tarjeta de producto ---------- */
  const precioTexto = p => p.variantes?.length ? p.variantes.map(v => `${v.nombre} ${money(v.precio)}`).join(' · ') : money(p.precio);
  const tarjeta = (p, n = 0, promo = false) => `<button class="product ${p.disponible === false ? 'off' : ''}" data-p="${p.id}" ${p.disponible === false ? 'disabled' : ''}>
      ${n ? `<span class="qty">${n}</span>` : ''}${p.disponible === false ? '<span class="tag badge b-bad plain">Agotado</span>' : promo && p.piezas_promo ? `<span class="tag badge b-ember plain" style="background:var(--ember);color:var(--ember-ink)">Hoy ${p.piezas_promo}</span>` : ''}
      <div class="ph">${foto(p)}</div>
      <div class="meta"><span class="name">${esc(p.nombre)}</span>${p.sabores_max ? `<span class="small muted">${p.sabores_max} sabor${p.sabores_max > 1 ? 'es' : ''}</span>` : ''}<span class="price">${precioTexto(p)}</span></div>
    </button>`;

  /* ---------- Sonido ---------- */
  let ctx;
  function beep(veces = 2, freq = 880) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < veces; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .28;
        o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
        o.start(t); o.stop(t + .24);
      }
    } catch (e) { /* sin audio */ }
  }

  /* ---------- Actualización periódica (se pausa con la pestaña oculta) ---------- */
  function cada(ms, fn) {
    let h;
    const tick = async () => { try { await fn(); } catch (e) { /* se reintenta */ } h = setTimeout(tick, ms); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearTimeout(h); tick(); } });
    tick();
  }

  /* ---------- Barra del personal ---------- */
  // Cada módulo es una pantalla separada; el panel de inicio los reúne.
  const MODULOS = [
    { href: '/caja', txt: 'Caja', ico: 'cash', roles: ['admin', 'cajero'], desc: 'Ventas, cobros, pedidos por cobrar y cierre del día.' },
    { href: '/mesero', txt: 'Mesero', ico: 'table', roles: ['admin', 'cajero', 'mesero'], desc: 'App para el celular: mesas, toma de pedidos y platos listos.' },
    { href: '/cocina', txt: 'Cocina', ico: 'chef', roles: ['admin', 'cajero', 'cocina'], desc: 'Pantalla de pedidos con tiempos y avisos.' },
    { href: '/inventario', txt: 'Inventario', ico: 'box', roles: ['admin', 'cajero'], desc: 'Stock, entradas, mermas y conteos.' },
    { href: '/reportes', txt: 'Reportes', ico: 'chart', roles: ['admin'], desc: 'Ventas por día, productos y métodos de pago.' },
    { href: '/admin', txt: 'Administración', ico: 'settings', roles: ['admin'], desc: 'Menú y precios, personal, negocio, códigos QR.' },
  ];
  async function shell() {
    const yo = await api('/api/yo');
    const mods = MODULOS.filter(n => n.roles.includes(yo.rol));
    const actual = MODULOS.find(m => m.href === location.pathname);
    const ini = yo.nombre.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const panel = mods.length > 1 && location.pathname !== '/panel';
    $('#shell').outerHTML = `<header class="topbar">
      ${panel ? `<a class="btn icon-btn" href="/panel" title="Volver al panel" aria-label="Volver al panel">${icon('back')}</a>` : ''}
      <a class="brand" href="${mods.length > 1 ? '/panel' : yo.inicio}">${logo()}<div><div class="brand-name">${actual ? esc(actual.txt) : esc(yo.negocio || 'Tito Restaurant').replace(/(\S+)$/, '<b>$1</b>')}</div><div class="brand-sub">${esc(yo.negocio || 'Tito Restaurant')} · MarketPOS</div></div></a>
      <span class="grow"></span>
      <span class="live" id="live">En línea</span>
      <div class="userbox"><button class="userbtn" id="ub" aria-haspopup="true"><span class="avatar">${esc(ini)}</span><span>${esc(yo.nombre)}<small>${esc(yo.rol_nombre)}</small></span></button>
        <div class="usermenu" id="um">${panel ? `<button id="um-panel">${icon('menu')}Panel de inicio</button>` : ''}<button id="um-clave">${icon('key')}Cambiar contraseña</button><button id="um-salir">${icon('logout')}Cerrar sesión</button></div></div>
    </header>`;
    $('#ub').onclick = e => { e.stopPropagation(); $('#um').classList.toggle('open'); };
    document.addEventListener('click', () => $('#um')?.classList.remove('open'));
    $('#um-salir').onclick = async () => { await api('/api/logout', { method: 'POST', body: {} }).catch(() => { }); location.href = '/login'; };
    $('#um-clave').onclick = cambiarClave;
    $('#um-panel') && ($('#um-panel').onclick = () => location.href = '/panel');
    return yo;
  }
  function cambiarClave() {
    const d = modal({
      titulo: 'Cambiar contraseña',
      cuerpo: `<label class="field"><span>Contraseña actual</span><input class="input" type="password" id="c1" autocomplete="current-password"></label>
        <label class="field"><span>Nueva contraseña</span><input class="input" type="password" id="c2" autocomplete="new-password" minlength="8"></label>
        <p class="small muted">Mínimo 8 caracteres.</p>`,
      pie: `<button class="btn" data-x>Cancelar</button><button class="btn btn-primary" id="c-ok">Guardar</button>`,
    });
    $('#c-ok', d).onclick = async () => {
      try { await api('/api/yo/clave', { method: 'POST', body: { actual: $('#c1', d).value, nueva: $('#c2', d).value } }); d.close(); toast('Contraseña actualizada'); }
      catch (e) { fallo(e); }
    };
  }

  /* ---------- App instalable (PWA) ---------- */
  let avisoInstalar = null;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => { }));
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); avisoInstalar = e; document.dispatchEvent(new Event('tito-instalable')); });
  const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  async function instalar() {
    if (avisoInstalar) {
      avisoInstalar.prompt();
      const r = await avisoInstalar.userChoice.catch(() => ({}));
      if (r.outcome === 'accepted') toast('¡Listo! Búscala en tu pantalla de inicio');
      avisoInstalar = null; document.dispatchEvent(new Event('tito-instalable'));
      return;
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    modal({
      titulo: 'Instalar como app',
      cuerpo: ios
        ? `<ol class="stack" style="padding-left:20px;gap:10px"><li>Abre esta página en <b>Safari</b>.</li><li>Toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li><li>Elige <b>Agregar a inicio</b> y luego <b>Agregar</b>.</li></ol>`
        : `<ol class="stack" style="padding-left:20px;gap:10px"><li>Abre esta página en <b>Chrome</b>.</li><li>Toca el menú <b>⋮</b> (arriba a la derecha).</li><li>Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li></ol>
           ${location.protocol === 'http:' && location.hostname !== 'localhost' ? '<p class="small muted">Dentro del WiFi del local (dirección http://192.168…), el teléfono crea un acceso directo. Para la instalación completa usa la dirección segura (https), por ejemplo la de Render.</p>' : ''}`,
      pie: '<button class="btn btn-primary" data-x>Entendido</button>',
    });
  }
  // Pinta un botón "Instalar app" que se oculta si ya se abrió como app
  function botonInstalar(el, texto = 'Instalar app') {
    if (!el) return;
    const pintar = () => { el.hidden = instalada(); el.innerHTML = icon('download', 'i-sm') + texto; };
    el.onclick = e => { e.preventDefault(); instalar(); };
    document.addEventListener('tito-instalable', pintar);
    pintar();
  }

  const ESTADO = { nuevo: 'Nuevo', preparando: 'Preparando', listo: 'Listo', entregado: 'Entregado', cancelado: 'Cancelado' };
  const TIPO = { mesa: 'Mesa', llevar: 'Para llevar', delivery: 'Delivery' };
  const FUENTE = { caja: 'Caja', mesero: 'Mesero', qr: 'Menú QR', web: 'Web' };
  const badgeEstado = e => `<span class="badge b-${e}">${ESTADO[e] || e}</span>`;
  const etiquetaPedido = p => p.tipo === 'mesa' ? `Mesa ${p.mesa}` : `${TIPO[p.tipo]}${p.cliente_nombre ? ' · ' + p.cliente_nombre : ''}`;

  return {
    $, $$, esc, money, pad, hora, fecha, fechaLarga, hoyISO, isoDe, segundosDesde, minutosDesde, reloj, hace,
    icon, logo, ART, art, foto, api, toast, fallo, modal, confirmar, elegir, precioLinea, precioTexto, carrito, tarjeta, beep, cada,
    shell, cambiarClave, MODULOS, instalar, botonInstalar, instalada, ESTADO, TIPO, FUENTE, badgeEstado, etiquetaPedido,
  };
})();

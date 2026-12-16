/* ══════════════════════════════════════════════════════════
   PORTAL CONTAX · NUMMEROS  —  lógica de la página
   Los datos llegan de Firebase (Firestore). Un proceso automático en
   GitHub (carpeta sync/) los copia desde Google Sheets cada 15 minutos.
   ══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var C = window.PORTAL || {};
  var DEMO = !C.firebase || /PEGAR/.test(C.firebase.apiKey || '') || /[?&]demo\b/.test(location.search);
  var app = document.getElementById('app');

  var S = {
    datos: null,          // documento del repartidor
    publico: null,        // anuncios, preguntas, formularios, encuesta
    lecturas: {},         // avisos que ya confirmó
    pagina: 'inicio',
    oscuro: leer('nm_oscuro') === '1',
    avisosVistos: false,
    usuario: null,
    carrusel: null,
    grafico: null,
    contenido: null       // anuncios, avisos y preguntas tal como se editan en CONTROL
  };

  /* ── Íconos de línea (sin emojis, regla de marca) ── */
  var T = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var IC = {
    inicio: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    pendientes: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    historial: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
    resumen: '<path d="M4 20V11M10 20V5M16 20v-8M21 20H3"/>',
    tramites: '<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
    preguntas: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.4M12 17h.01"/>',
    contacto: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    instalar: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    mas: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    salir: '<path d="M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',
    luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    escudo: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    flechaIzq: '<path d="m15 6-6 6 6 6"/>',
    ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    flechaDer: '<path d="m9 6 6 6-6 6"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    estrella: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    panel: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    imagen: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    megafono: '<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    descargar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    mas2: '<path d="M12 5v14M5 12h14"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    arriba: '<path d="m6 15 6-6 6 6"/>',
    abajo: '<path d="m6 9 6 6 6-6"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    factura: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    campana: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    telegram: '<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7z"/>',
    whatsapp: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5 5 16.2a8.5 8.5 0 1 1 15.5-4.6z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1-1 .9a5 5 0 0 1-2.6-2.6l.9-1-1-2.2z"/>'
  };
  function ic(n) { return '<span class="ic"><svg viewBox="0 0 24 24" ' + T + ' aria-hidden="true">' + (IC[n] || '') + '</svg></span>'; }

  /* ── Ayudantes ── */
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function conEnlaces(t) {
    return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
  }
  /* Texto de los avisos: **negrita**, párrafos, viñetas y enlaces; sin emojis */
  function formatoAviso(t) {
    t = String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '');
    return t.split(/\n\s*\n/).map(function (bloque) {
      var lineas = bloque.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lineas.length) return '';
      var f = function (l) {
        return esc(l).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '')
          .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
      };
      if (lineas.every(function (l) { return /^[-•*]\s+/.test(l); }))
        return '<ul>' + lineas.map(function (l) { return '<li>' + f(l.replace(/^[-•*]\s+/, '')) + '</li>'; }).join('') + '</ul>';
      return '<p>' + lineas.map(f).join('<br>') + '</p>';
    }).join('');
  }
  function numero(v) {
    if (typeof v === 'number') return v;
    if (v == null || v === '') return null;
    var t = String(v).replace(/[^\d,.-]/g, '');
    if (t.indexOf(',') >= 0 && t.indexOf('.') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (t.indexOf(',') >= 0) t = t.replace(',', '.');
    var n = parseFloat(t);
    return isNaN(n) ? null : n;
  }
  /* Formato boliviano: Bs 48.250,00 */
  function bs(v) {
    var n = numero(v);
    if (n === null) return '—';
    var neg = n < 0; n = Math.abs(n);
    var p = n.toFixed(2).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + 'Bs ' + p[0] + ',' + p[1];
  }
  function primerNombre(n) {
    var t = String(n || '').trim().toLowerCase().split(/\s+/)[0] || '';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function nombreCompleto(n) {
    return String(n || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  /* v3.43 · Campana de notificaciones en la barra de arriba (celular); punto rojo si los avisos no están activos */
  function campanaHdr() {
    var e = window.NM_NOTIF ? window.NM_NOTIF.estado() : 'sin-soporte';
    var falta = e === 'disponible' || e === 'bloqueadas' || e === 'instalar-iphone';
    return '<button class="hdr-btn solo hdr-campana" data-accion="campana" aria-label="Notificaciones" title="Notificaciones">' + ic('campana') + (falta ? '<em class="punto" aria-hidden="true"></em>' : '') + '</button>';
  }
  function fechaTexto(f) {
    if (!f) return '';
    var d = f.toDate ? f.toDate() : new Date(f);
    if (isNaN(d)) return '';
    function z(x) { return (x < 10 ? '0' : '') + x; }
    return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' a las ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }
  /* v3.41 · Avisos en la esquina con ícono, barrita de tiempo y ✕ (se van solos) */
  function aviso(msg, tipo) {
    msg = String(msg || '');
    if (!tipo) tipo = /^(no se|no pud|error|falta|sin nit|escribe|demostraci)/i.test(msg) ? (/^demostraci/i.test(msg) ? 'info' : 'err') : 'ok';
    var caja = document.getElementById('nmAvisos');
    if (!caja) { caja = document.createElement('div'); caja.id = 'nmAvisos'; caja.setAttribute('aria-live', 'polite'); document.body.appendChild(caja); }
    while (caja.children.length >= 3) caja.firstChild.remove();
    var ms = Math.min(9000, Math.max(3200, 1800 + msg.length * 45));
    var t = document.createElement('div');
    t.className = 'toast nm-av ' + tipo; t.setAttribute('role', tipo === 'err' ? 'alert' : 'status');
    t.innerHTML = '<i>' + (tipo === 'err' ? '!' : tipo === 'info' ? 'i' : '✓') + '</i><span></span><button type="button" aria-label="Cerrar">×</button><u style="animation-duration:' + ms + 'ms"></u>';
    t.querySelector('span').textContent = msg;
    caja.appendChild(t);
    var fin = setTimeout(quitar, ms);
    function quitar() { clearTimeout(fin); t.classList.add('fuera'); setTimeout(function () { t.remove(); }, 250); }
    t.querySelector('button').onclick = quitar;
  }
  function wa(numero, texto) {
    return 'https://wa.me/' + numero + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }
  function telVisible(n) { return String(n).replace(/^591/, ''); }

  /* Debe ser igual a sync/sincronizar.mjs */
  function limpiarCelular(c) {
    c = String(c || '').replace(/\D/g, '');
    if (c.length === 8) c = '591' + c;
    return c;
  }
  function idSeguro(id) { return String(id || '').trim().replace(/[^a-zA-Z0-9._-]/g, '_'); }
  function correoDe(id) { return idSeguro(id).toLowerCase() + '@' + C.dominioUsuarios; }
  function claveDe(cel, id) { return 'NM-' + cel + '-' + String(id || '').trim(); }

  /* Reemplaza IDYANGO, NOMBRE y CELULAR en los links de formularios */
  function prellenar(url) {
    var d = S.datos || {};
    return String(url || '')
      .replace(/IDYANGO/g, encodeURIComponent(d.id || ''))
      .replace(/NOMBRE/g, encodeURIComponent(d.nombre || ''))
      .replace(/CELULAR/g, encodeURIComponent(d.celular || ''));
  }

  function aplicarTema() {
    document.body.classList.toggle('dark-mode', S.oscuro);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', S.oscuro ? '#051F20' : '#F4FAF5');
  }

  /* ══════════ FIREBASE ══════════ */
  var auth = null, db = null;
  if (!DEMO) {
    firebase.initializeApp(C.firebase);
    auth = firebase.auth();
    db = firebase.firestore();
  }

  function iniciar() {
    aplicarTema();
    if (C.mantenimiento && !/[?&]probar\b/.test(location.search)) { pintarMantenimiento(); return; }
    if (DEMO) {
      if (leer('nm_demo_sesion') === '1') { cargarDemo(); } else { pintarLogin(); }
      return;
    }
    auth.onAuthStateChanged(function (u) {
      S.usuario = u;
      if (!u) { S.datos = null; pintarLogin(); return; }
      u.getIdTokenResult().then(function (t) {
        // La administración se mudó a CONTROL: la cuenta de administrador vieja se cierra sin mensaje
        if (t.claims && t.claims.admin) { auth.signOut(); return; }
        cargarDatos();
      }, function () { cargarDatos(); });
    });
  }

  /* ── Animación de carga al entrar (mínimo 5 segundos) ── */
  var CARGA_MS = 5000, cargaDesde = 0, cargaPaso = null;
  var PASOS = ['Verificando tu acceso…', 'Sincronizando tus pagos…', 'Revisando tus facturas y trámites…', 'Preparando tu resumen…'];
  var N_PATH = 'M0 427 L0 728 L136 728 L136 634 Z M410 0 L410 85 L546 292 L546 0 Z M0 0 L148 0 L410 458.5 L410 341 L546 548 L546 728 L401.71 728 L136 263 L136 379 L0 172 Z';
  function mostrarCarga() {
    if (document.getElementById('nmCarga')) return;
    cargaDesde = Date.now();
    pararCarrusel();
    app.innerHTML = '<div class="nm-carga" id="nmCarga" role="status" aria-live="polite"><div class="nm-patron" aria-hidden="true"></div>' +
      '<svg class="nm-n" viewBox="0 0 546 728" role="img" aria-label="Cargando"><clipPath id="nmLlenado"><rect class="nm-ola" x="0" y="728" width="546" height="728"><animate attributeName="y" values="728;520;300;90;0" keyTimes="0;0.25;0.5;0.8;1" dur="' + (CARGA_MS / 1000) + 's" fill="freeze" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"/></rect></clipPath>' +
      '<path class="nm-n-base" d="' + N_PATH + '"></path><path class="nm-n-fill" clip-path="url(#nmLlenado)" d="' + N_PATH + '"></path></svg>' +
      '<p class="nm-titulo">Actualizando datos</p><p class="nm-paso" id="nmPaso">' + PASOS[0] + '</p></div>';
    var i = 0;
    clearInterval(cargaPaso);
    cargaPaso = setInterval(function () {
      var el = document.getElementById('nmPaso');
      if (!el) { clearInterval(cargaPaso); return; }
      i = Math.min(i + 1, PASOS.length - 1);
      el.classList.remove('entra'); void el.offsetWidth; el.textContent = PASOS[i]; el.classList.add('entra');
    }, CARGA_MS / PASOS.length);
  }
  /* Espera a que la animación cumpla su tiempo antes de mostrar el portal */
  function trasCarga(fn) {
    var falta = cargaDesde ? Math.max(0, CARGA_MS - (Date.now() - cargaDesde)) : 0;
    setTimeout(function () { clearInterval(cargaPaso); cargaDesde = 0; fn(); }, falta);
  }

  function cargarDatos() {
    mostrarCarga();
    var uid = S.usuario.uid;
    Promise.all([
      db.collection('repartidores').doc(uid).get(),
      db.collection('publico').doc('portal').get(),
      db.collection('publico').doc('contenido').get(),
      db.collection('repartidores').doc(uid).collection('lecturas').get(),
      db.collection('perfiles').doc(uid).get().catch(function () { return null; }),
      // Con fuentePagos 'control' los pagos salen de «semanas» (las escribe CONTROL)
      C.fuentePagos === 'control' ? db.collection('semanas').where('uid', '==', uid).get() : Promise.resolve(null),
      // y el historial anterior (HistPagosMTG migrado por CONTROL)
      C.fuentePagos === 'control' ? db.collection('historialRider').doc(uid).get().catch(function () { return null; }) : Promise.resolve(null)
    ]).then(function (r) {
      if (!r[0].exists) {
        pintarMensaje('Tus datos se están preparando',
          'Tu cuenta existe, pero todavía no llegaron tus datos. Vuelve a intentar en unos minutos. Si el problema sigue, escríbenos.');
        return;
      }
      S.datos = r[0].data();
      S.perfil = r[4] && r[4].exists ? r[4].data() : null;
      if (r[5]) aplicarSemanas(S.datos, r[5], r[6] && r[6].exists ? r[6].data() : null);
      S.publico = r[1].exists ? r[1].data() : {};
      aplicarContenido(r[2].exists ? r[2].data() : {});
      S.lecturas = {};
      r[3].forEach(function (d) { S.lecturas[d.id] = true; });
      trasCarga(arrancarApp);
    }).catch(function (e) {
      console.error(e);
      pintarMensaje('No pudimos cargar tus datos', 'Revisa tu conexión a internet e intenta de nuevo.');
    });
  }

  /* Semanas de pago desde la colección «semanas»: arma pendientes, historial y la lista completa de semanas.
     Estados: pendiente · en_planilla («Enviado a pagar») · pagado · no_habilitado (importe 0) */
  function aplicarSemanas(d, q, hr) {
    var l = []; q.forEach(function (x) { l.push(x.data()); });
    // «repartidores» lo escribe el robot y a veces llega sin nombre: se usa el de sus semanas o su razón social
    if (!String(d.nombre || '').trim()) { var conNombre = l.filter(function (s) { return s.nombre; })[0]; d.nombre = conNombre ? conNombre.nombre : ((S.perfil && S.perfil.razonSocial) || ''); }
    // Pagos anteriores (HistPagosMTG): [semana, rango, importe, fechaPago ISO, nroFactura]; no se repiten los que ya están en «semanas»
    var filas = []; try { filas = hr ? JSON.parse(hr.filas || '[]') : []; } catch (e) { filas = []; }
    var ordenDe = function (t) {
      var x = String(t || ''), m = x.match(/G\s*(\d{2,4})\s*$/i), a = m ? Number(m[1].length === 2 ? '20' + m[1] : m[1]) : Number((x.match(/20\d\d/) || [0])[0]);
      var n = Number((x.replace(/G\s*\d{2,4}\s*$/i, '').match(/(\d{1,2})/) || [0, 0])[1]);
      return (a || 0) * 100 + n;
    };
    var ya = {}; l.forEach(function (s) { if (s.estado === 'pagado') ya[(s.orden || ordenDe(s.semana)) + '|' + Math.round((Number(s.importe) || 0) * 100)] = s; });
    filas.forEach(function (f) {
      var o = ordenDe(f[0]), k = o + '|' + Math.round((Number(f[2]) || 0) * 100);
      // Ya está en «semanas»: no se repite, pero se le pasa el N.º de factura del historial (las semanas no lo guardan)
      if (ya[k]) { if (typeof ya[k] === 'object' && !ya[k].factura && f[4]) ya[k].factura = f[4]; return; }
      ya[k] = 1;
      l.push({ semana: f[0], rango: f[1], importe: Number(f[2]) || 0, estado: 'pagado', fechaPago: f[3], orden: o, factura: f[4] });
    });
    l.sort(function (a, b) { return (b.orden || 0) - (a.orden || 0); });
    var fecha = function (iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso || ''); };
    var suma = function (x) { return Math.round(x.reduce(function (t, s) { return t + s.importe; }, 0) * 100) / 100; };
    d.semanas = l.map(function (s) {
      return { semana: s.semana, rango: s.rango || '', importe: Number(s.importe) || 0, tipo: s.estado, ganancias: Number(s.ganancias) || 0, anterior: Number(s.importeAnterior) || 0,
        fechaPago: s.fechaPago ? fecha(s.fechaPago) : '', factura: s.factura || '', fuera: s.fueraDePlanilla ? s.fueraDePlanilla.motivo : '', rebote: !!s.rebote };
    });
    d.pendientes = d.semanas.filter(function (s) { return s.tipo === 'pendiente' || s.tipo === 'en_planilla'; }).map(function (s) {
      return Object.assign({}, s, { enPlanilla: s.tipo === 'en_planilla', estado: s.tipo === 'en_planilla' ? 'Enviado a pagar' : s.fuera ? 'No entró a la planilla' : s.rebote ? 'Devuelto por el banco' : 'Pendiente' });
    });
    d.historial = d.semanas.filter(function (s) { return s.tipo === 'pagado'; });
    // Pagadas sin factura (igual que CONTROL): N.º vacío, «Pago Retenido» o «Falta factura». Incluye las habilitadas por excepción
    // que se pagaron sin factura. «Mis facturas» quita las que ya tienen una factura subida, emitida por CONTAX o verificada.
    d.porEmitir = d.historial.filter(function (s) { var t = String(s.factura || '').trim(); return s.importe > 0 && (!t || /RETEN|FALTA/i.test(t)); });
    // 3.37 · La Paz: plazo de 30 días desde el primer pago para abrir su NIT (la misma regla de CONTROL)
    var lpz = /^(LPZ|LP|LA PAZ)$/i;
    d.esLaPaz = l.some(function (s) { return lpz.test(String(s.ciudad || '').trim()); }) || lpz.test(String(d.ciudad || '').trim());
    d.primerPago = l.filter(function (s) { return s.estado === 'pagado' && (Number(s.importe) || 0) > 0 && /^\d{4}-\d{2}-\d{2}/.test(String(s.fechaPago || '')); })
      .map(function (s) { return String(s.fechaPago).slice(0, 10); }).sort()[0] || '';
    d.ultimaSemana = d.semanas[0] || null;
    d.habilitado = !(d.ultimaSemana && d.ultimaSemana.tipo === 'no_habilitado');
    d.resumen = { pendientes: { cantidad: d.pendientes.length, total: suma(d.pendientes) }, pagados: { cantidad: d.historial.length, total: suma(d.historial) } };
  }
  /* Explicación corta de una semana (debajo del estado) */
  function notaSemana(s) {
    if (s.tipo === 'no_habilitado') return s.ganancias > 0 ? 'Saliste en Bs 0, pero generaste ' + bs(s.ganancias) + '. No se pierde: se suma a tu próxima semana habilitada y lo facturas junto con ella.' : 'Sin actividad esta semana.';
    var n = [];
    if (s.tipo === 'en_planilla') n.push('Ya está en la planilla del banco. Solo falta que el banco confirme el pago.');
    else if (s.tipo === 'pendiente' && s.fuera) n.push('No entró a la planilla del banco: ' + s.fuera.charAt(0).toLowerCase() + s.fuera.slice(1) + '. Actualiza tus datos en Yango para cobrar en la próxima planilla.');
    else if (s.tipo === 'pendiente' && s.rebote) n.push('El banco devolvió este pago. Revisa que tus datos bancarios en Yango estén bien.');
    if (s.anterior > 0) n.push('Incluye ' + bs(s.anterior) + ' de semanas anteriores.');
    return n.join(' ');
  }
  function chipSemanaTipo(s) {
    var t = { pagado: ['ok', 'Pagado' + (s.fechaPago ? ' el ' + s.fechaPago : '')], en_planilla: ['pend', 'Enviado a pagar'], pendiente: [s.fuera || s.rebote ? 'mal' : 'pend', s.fuera ? 'No entró a la planilla' : s.rebote ? 'Devuelto por el banco' : 'Pendiente'], no_habilitado: ['mal', 'No habilitado'] }[s.tipo] || ['pend', s.tipo];
    return '<span class="chip ' + t[0] + '">' + esc(t[1]) + '</span>' +
      (s.tipo === 'pagado' && /RETENID/i.test(s.factura) ? ' <span class="chip pend">Factura pendiente de emisión</span>' : '');
  }

  /* Anuncios, avisos y preguntas (se editan en CONTROL) */
  function hoyISO() {
    var d = new Date(), z = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function vigente(it) {
    var h = hoyISO();
    return it && it.activo !== false && (!it.desde || h >= it.desde) && (!it.hasta || h <= it.hasta);
  }
  function aplicaAviso(a, d) {
    switch (a.paraQuien) {
      case 'NO HABILITADOS': return d.habilitado === false;
      case 'SIN POLIZA': return !d.poliza;
      case 'CON PENDIENTES': return (d.pendientes || []).length > 0;
      case 'IDS': return String(a.ids || '').split(/[,;\s]+/).some(function (x) { return x && idSeguro(x).toUpperCase() === idSeguro(d.id).toUpperCase(); });
      default: return true;
    }
  }
  function aplicarContenido(c) {
    S.contenido = c || {};
    S.publico = S.publico || {};
    S.publico.anuncios = (S.contenido.anuncios || []).filter(function (a) { return vigente(a) && a.imagen; })
      .sort(function (a, b) { return (a.orden || 999) - (b.orden || 999); });
    var cats = [], porCat = {};
    (S.contenido.preguntas || []).forEach(function (q) {
      if (!vigente(q) || !q.p || !q.r) return;
      var c = q.categoria || 'General';
      if (!porCat[c]) { porCat[c] = []; cats.push(c); }
      porCat[c].push(q);
    });
    S.publico.preguntas = cats.map(function (c) {
      return { nombre: c, preguntas: porCat[c].sort(function (a, b) { return (a.orden || 999) - (b.orden || 999); }).map(function (q) { return { p: q.p, r: q.r }; }) };
    });
    var peso = { URGENTE: 0, IMPORTANTE: 1, INFO: 2 };
    if (S.datos) S.datos.avisos = (S.contenido.avisos || []).filter(function (a) { return vigente(a) && aplicaAviso(a, S.datos); })
      .sort(function (a, b) { return (peso[a.tipo] == null ? 2 : peso[a.tipo]) - (peso[b.tipo] == null ? 2 : peso[b.tipo]); });
  }

  function pintarMantenimiento() {
    app.innerHTML = '<div class="nm-pantalla"><div class="nm-patron" aria-hidden="true"></div>' +
      '<img src="marca/logos/nummeros-logotipo-apilado-' + (S.oscuro ? 'claro' : 'principal') + '.svg" alt="NUMMEROS">' +
      '<div style="max-width:380px"><div class="nm-login-titulo">Portal EN MANTENIMIENTO</div>' +
      '<p class="muted" style="margin-top:6px">Estamos mejorando el portal para mostrarte tus pagos más rápido. Por ahora no está en servicio. Vuelve en unas horas.</p></div>' +
      '<a class="btn sec" href="' + wa(C.whatsappGeneral, 'Hola, tengo una consulta mientras el Portal CONTAX está en mantenimiento.') + '" target="_blank" rel="noopener">Escribir por WhatsApp</a></div>';
  }
  function pintarMensaje(titulo, texto) {
    clearInterval(cargaPaso); cargaDesde = 0;
    app.innerHTML = '<div class="nm-pantalla"><div class="nm-patron" aria-hidden="true"></div>' +
      '<img src="marca/logos/nummeros-logotipo-apilado-' + (S.oscuro ? 'claro' : 'principal') + '.svg" alt="NUMMEROS">' +
      '<div style="max-width:380px"><div class="nm-login-titulo">' + esc(titulo) + '</div><p class="muted" style="margin-top:6px">' + esc(texto) + '</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' +
      '<button class="btn" data-accion="recargar">Intentar de nuevo</button>' +
      '<a class="btn sec" href="' + wa(C.whatsappGeneral, 'Hola, no puedo ver mis datos en el Portal CONTAX.') + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>' +
      '<button class="btn sec" data-accion="salir">Salir</button></div></div>';
  }

  /* ══════════ INICIO DE SESIÓN ══════════ */
  /* Fotografía oficial "Los clásicos de los números" (las mismas del manual de marca) */
  var P_ = { nombre: 'Pitágoras', rasgo: 'Los números del día a día' }, E_ = { nombre: 'Euclides', rasgo: 'El orden' }, A_ = { nombre: 'Arquímedes', rasgo: 'El equilibrio' };
  function foto(img, quien, frase, pos) { return { img: img, nombre: quien.nombre, rasgo: quien.rasgo, frase: frase, pos: pos }; }
  var FOTOS = [
    foto('pitagoras-tablet', P_, 'Tus pagos de cada semana, siempre al día.', '50% 30%'),
    foto('pitagoras-celular', P_, 'Tus números, desde el celular.', '68% 30%'),
    foto('pitagoras-senalando', P_, 'Aquí está todo lo que te toca cobrar.', '75% 22%'),
    foto('pitagoras-inventario', P_, 'Cada semana registrada, en su lugar.', '62% 30%'),
    foto('euclides-laptop', E_, 'Tus facturas y trámites, bien ordenados.', '55% 30%'),
    foto('euclides-lentes', E_, 'Revisamos cada factura con lupa.', '58% 22%'),
    foto('euclides-compas', E_, 'Mira cómo crecen tus cobros.', '72% 40%'),
    foto('euclides-caminando', E_, 'Tu portal te acompaña a donde vayas.', '50% 22%'),
    foto('arquimedes-balanza', A_, 'Lo que facturas y lo que cobras, cuadrado.', '50% 30%'),
    foto('arquimedes-cafeteria', A_, 'Cuentas claras en cada venta.', '62% 35%'),
    foto('los-tres-reunion', { nombre: 'Los clásicos', rasgo: 'Los tres juntos' }, 'Trabajando para que tus números cuadren.', '50% 40%')
  ];
  var FOTOS_OSCURO = [
    foto('arquimedes-pensando', A_, 'Lo que facturas y lo que cobras, cuadrado.', '62% 30%'),
    foto('arquimedes-eureka', A_, '¡Eureka! Tu pago ya está registrado.', '72% 40%')
  ];
  /* 4 fotos al azar para la pantalla de ingreso (el carrusel rota 4) */
  function fotosAlAzar(lista, n) {
    var l = lista.slice();
    for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; }
    while (l.length < n) l = l.concat(l);
    return l.slice(0, n);
  }
  function insignia(p) {
    return '<div class="nm-nombre"><i><img src="marca/logos/nummeros-isotipo-blanco.svg" alt=""></i>' + p.nombre + '<span>' + p.rasgo + '</span></div>';
  }

  function pintarLogin(error) {
    pararCarrusel();
    var fotos = fotosAlAzar(S.oscuro ? FOTOS_OSCURO : FOTOS, 4);
    var cel = leer('nm_ultimo_celular') || '';
    app.innerHTML =
      '<div class="nm-login">' +
        '<main class="nm-login-panel"><div class="nm-patron" aria-hidden="true"></div>' +
          '<form class="nm-login-card" id="formLogin" novalidate>' +
            '<img class="nm-login-logo" src="marca/logos/nummeros-logotipo-apilado-' + (S.oscuro ? 'claro' : 'principal') + '.svg" alt="NUMMEROS">' +
            '<div class="nm-login-slogan">Sistemas a la medida de tu empresa.</div>' +
            '<h1 class="nm-login-titulo">Portal CONTAX</h1>' +
            '<p class="nm-login-sub">Consulta tus pagos, facturas y trámites. Ingresa con tu celular y tu ID de Yango.</p>' +
            '<div class="nm-campo"><label for="cel">Número de celular</label>' +
              '<input id="cel" inputmode="numeric" autocomplete="tel" placeholder="591 7XXXXXXX" value="' + esc(cel) + '" required>' +
              '<small>Con o sin el 591 adelante.</small></div>' +
            '<div class="nm-campo"><label for="idy">ID de Yango</label>' +
              '<input id="idy" type="password" autocomplete="current-password" placeholder="Tu ID de Yango" required></div>' +
            '<div class="nm-login-err" id="errLogin" role="alert">' + esc(error || '') + '</div>' +
            '<button class="nm-login-btn" id="btnEntrar" type="submit">Ingresar</button>' +
            '<p class="nm-login-ayuda"><button type="button" class="enlace" data-accion="sinid">No sé mi ID de Yango</button> · <a href="' + wa(C.whatsappGeneral, 'Hola, no puedo entrar al Portal CONTAX.') + '" target="_blank" rel="noopener">Otro problema para entrar</a></p>' +
          '</form>' +
          '<div class="nm-login-pie"><span class="nm-login-ver">Portal CONTAX · v' + esc(C.version) + (DEMO ? ' · demostración' : '') + '</span>' +
            '<span>NUMMEROS by CONTAX · Santa Cruz de la Sierra, Bolivia</span>' +
            '<button class="hdr-btn" type="button" data-accion="tema" style="margin-top:6px">' + ic(S.oscuro ? 'sol' : 'luna') + (S.oscuro ? 'Modo claro' : 'Modo oscuro') + '</button></div>' +
        '</main>' +
        '<aside class="nm-login-foto" aria-label="Escultura griega trabajando con NUMMEROS">' +
          fotos.map(function (p) {
            return '<figure><img src="marca/clasicos/' + p.img + '.jpg"' + (p.pos ? ' style="object-position:' + p.pos + '"' : '') +
              ' alt="' + p.nombre + ', escultura griega de mármol"><figcaption>' + insignia(p) + '<div class="nm-frase">' + p.frase + '</div></figcaption></figure>';
          }).join('') +
          '<div class="nm-login-lema">Tus pagos, claros y al día.<small>Portal de repartidores · NUMMEROS by CONTAX</small></div>' +
        '</aside>' +
      '</div>';
    document.getElementById('formLogin').addEventListener('submit', entrar);
  }

  function entrar(e) {
    e.preventDefault();
    var err = document.getElementById('errLogin');
    var cel = limpiarCelular(document.getElementById('cel').value);
    var id = String(document.getElementById('idy').value || '').trim();
    if (!/^591\d{8}$/.test(cel)) { err.textContent = 'Revisa tu celular: deben ser 8 números (con o sin el 591).'; return; }
    if (!id) { err.textContent = 'Escribe tu ID de Yango.'; return; }
    var btn = document.getElementById('btnEntrar');
    btn.disabled = true; btn.textContent = 'Verificando…'; err.textContent = '';
    guardar('nm_ultimo_celular', cel);

    if (DEMO) { guardar('nm_demo_sesion', '1'); setTimeout(cargarDemo, 400); return; }

    auth.signInWithEmailAndPassword(correoDe(id), claveDe(cel, id)).catch(function (ex) {
      btn.disabled = false; btn.textContent = 'Ingresar';
      var c = ex && ex.code || '';
      if (/invalid|wrong-password|user-not-found/.test(c)) err.textContent = 'Celular o ID incorrecto. Revisa tus datos.';
      else if (/too-many-requests/.test(c)) err.textContent = 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
      else if (/network/.test(c)) err.textContent = 'No hay conexión a internet.';
      else err.textContent = 'No pudimos ingresar. Intenta de nuevo.';
    });
  }

  function salir() {
    pararCarrusel();
    if (window.NM_CHAT) window.NM_CHAT.quitar();
    if (window.NM_FACTURAS) window.NM_FACTURAS.salir();
    if (window.NM_DOCUMENTOS) window.NM_DOCUMENTOS.salir();
    S.datos = null; S.avisosVistos = false;
    if (DEMO) { guardar('nm_demo_sesion', '0'); pintarLogin(); return; }
    auth.signOut();
  }

  /* ══════════ ESTRUCTURA DE LA APP ══════════ */
  var MENU = [
    { sec: 'Mis pagos' },
    { id: 'inicio', t: 'Inicio', i: 'inicio' },
    { id: 'pendientes', t: 'Pendientes', i: 'pendientes' },
    { id: 'facturas', t: 'Mis facturas', i: 'doc' },
    { id: 'historial', t: 'Historial', i: 'historial' },
    { id: 'reporte', t: 'Reporte', i: 'resumen' },
    { id: 'documentos', t: 'Mis documentos', i: 'doc' },
    { sec: 'Ayuda' },
    { id: 'tramites', t: 'Mis trámites', i: 'tramites' },
    { id: 'servicios', t: 'Ayuda con tu facturación', i: 'factura', seccion: 'servicios' },
    { id: 'tutoriales', t: 'Tutoriales', i: 'video', seccion: 'tutoriales' },
    { id: 'preguntas', t: 'Preguntas', i: 'preguntas' },
    { id: 'contacto', t: 'Contacto', i: 'contacto' },
    { id: 'notificaciones', t: 'Notificaciones', i: 'campana' },
    { id: 'instalar', t: 'Instalar en el celular', i: 'instalar' }
  ];
  /* v3.44 · Segunda barra (arriba) en el celular con las pestañas que no entran abajo */
  var SUBNAV = [['historial', 'Historial', 'historial'], ['reporte', 'Reporte', 'resumen'], ['documentos', 'Mis documentos', 'doc'], ['contacto', 'Nuestro contacto', 'contacto'], ['servicios', 'Ayuda con tu facturación', 'factura', 'servicios'], ['tutoriales', 'Tutoriales', 'video', 'tutoriales'], ['instalar', 'Instalar', 'instalar']];
  var TABS = [
    { id: 'inicio', t: 'Inicio', i: 'inicio' },
    { id: 'guia', t: 'Guía', i: 'info', nuevo: true },
    { id: 'pendientes', t: 'Pendientes', i: 'pendientes' },
    { id: 'facturas', t: 'Facturas', i: 'doc' },
    { id: 'tramites', t: 'Trámites', i: 'tramites' }
  ];

  function seccionVisible(k) { return !k || (C.secciones && C.secciones[k]); }
  function seccionOculta(k) { return k && !(C.secciones && C.secciones[k]); }
  function menu() {
    return MENU.filter(function (x) { return seccionVisible(x.seccion); });
  }

  function cuentas() {
    var d = S.datos || {};
    var tr = (d.tramites || []).filter(function (t) { return claseTramite(t) !== 'ok'; }).length;
    return { pendientes: (d.pendientes || []).length, tramites: tr };
  }

  function arrancarApp() {
    var d = S.datos;
    app.innerHTML =
      (DEMO ? '<div class="demo-cinta">Modo demostración: estos datos son de ejemplo. Los datos reales aparecen cuando se conecte Firebase.</div>' : '') +
      '<header class="hdr">' +
        '<button class="hdr-brand" data-ir="inicio" aria-label="Ir al inicio"><img src="marca/logos/nummeros-logotipo-horizontal-' + (S.oscuro ? 'claro' : 'principal') + '.svg" alt="NUMMEROS">' +
        '<span class="hdr-emp"><b>Portal CONTAX</b>' + esc(d.nombre || '') + ' · ID ' + esc(d.id || '') + '</span>' +
        /* v3.43 · En el celular el nombre y el ID van debajo del logo (así CONTAX sabe quién es cuando envían una captura) */
        '<span class="hdr-id-movil"><b>' + esc(nombreCompleto(d.nombre)) + '</b><i>ID ' + esc(d.id || '') + '</i></span></button>' +
        '<div class="hdr-r">' +
          '<span class="hdr-sync">' + (ultimaSync() ? 'Datos al ' + fechaTexto(ultimaSync()) : '') + '</span>' +
          '<button class="tema-sw" data-accion="tema" role="switch" aria-checked="' + (S.oscuro ? 'true' : 'false') + '" aria-label="Modo oscuro" title="' + (S.oscuro ? 'Pasar a modo claro' : 'Pasar a modo oscuro') + '"><span class="tema-sw-k">' + ic(S.oscuro ? 'luna' : 'sol') + '</span></button>' +
          campanaHdr() +
          '<button class="hdr-btn hdr-salir" data-accion="salir" aria-label="Salir" title="Salir">' + ic('salir') + '<span>Salir</span></button>' +
        '</div>' +
        '<nav class="subnav" id="subnav" aria-label="Más secciones"></nav>' +
      '</header>' +
      '<div class="layout">' +
        '<nav class="nav" id="nav" aria-label="Menú"></nav>' +
        '<main class="cnt"><div class="cnt-in" id="pagina"></div></main>' +
      '</div>' +
      '<nav class="tabbar" id="tabbar" aria-label="Menú"></nav>';
    var h = (location.hash || '').replace('#/', '');
    if (h === 'resumen') h = 'reporte';
    ir(PAGINAS[h] ? h : 'inicio', true);
    if (window.NM_CHAT && ((C.ia && C.ia.url) || DEMO)) window.NM_CHAT.montar();
    if (window.NM_NOTIF) setTimeout(window.NM_NOTIF.renovar, 2500);
    // El NIT se pide una sola vez (antes de los avisos)
    if (!S.perfil && !DEMO && !S.nitPreguntado) { S.nitPreguntado = true; setTimeout(function () { pedirNit(function () { if (!S.avisosVistos) { S.avisosVistos = true; mostrarAvisos(); } }); }, 400); return; }
    if (!S.avisosVistos) { S.avisosVistos = true; setTimeout(mostrarAvisos, 500); }
  }

  /* NIT y razón social del repartidor (colección perfiles). Se registran una sola vez;
     después solo el equipo los cambia desde CONTROL. Con ellos se revisan las facturas que sube. */
  function pedirNit(alTerminar) {
    var d = S.datos || {}, m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<form class="modal-caja" role="dialog" aria-modal="true" aria-labelledby="nitTit" novalidate>' +
      '<div class="modal-cab"><div class="nm-patron oscuro" aria-hidden="true"></div>' +
        '<div class="modal-fila"><img class="iso" src="marca/logos/nummeros-isotipo-blanco.svg" alt=""><span class="modal-chip">' + ic('doc') + 'Una sola vez</span></div>' +
        '<h3 id="nitTit">Registra tu NIT</h3></div>' +
      '<div class="modal-cuerpo"><p>Con tu NIT revisamos que las facturas que subes sean tuyas. Escríbelo tal como aparece en tus facturas.</p>' +
        '<div class="fm-campo"><label for="nitNum">NIT</label><input id="nitNum" inputmode="numeric" maxlength="15" autocomplete="off" placeholder="8130553010"></div>' +
        '<div class="fm-campo"><label for="nitRazon">Nombre o razón social (como figura en tu NIT)</label><input id="nitRazon" maxlength="160" value="' + esc(d.nombre || '') + '"></div>' +
        '<div id="nitConf" style="display:none;text-align:center;padding:6px 0"><p style="margin-bottom:6px">¿Tus datos son correctos?</p>' +
          '<p style="font-size:1.35em;margin-bottom:4px"><b class="num" id="nitConfNum"></b></p><p style="margin-bottom:10px"><b id="nitConfRaz"></b></p>' +
          '<p class="muted">Después solo CONTAX puede cambiarlo.</p></div>' +
        '<div class="nm-login-err" id="nitErr" role="alert"></div></div>' +
      '<div class="modal-pie"><button type="button" class="btn sec" data-luego>Todavía no tengo NIT</button><button class="btn" type="submit" id="nitBtn">Guardar</button></div></form>';
    document.body.appendChild(m);
    var num = m.querySelector('#nitNum'), raz = m.querySelector('#nitRazon'), err = m.querySelector('#nitErr'), btn = m.querySelector('#nitBtn'), confirmado = false;
    var luego = m.querySelector('[data-luego]'), conf = m.querySelector('#nitConf'), partes = m.querySelectorAll('.modal-cuerpo > p, .modal-cuerpo > .fm-campo');
    num.focus();
    var cerrar = function () { m.remove(); if (alTerminar) alTerminar(); };
    // Paso 1 = escribir los datos; paso 2 = pantalla de confirmación (Sí, guardar / Corregir)
    var paso = function (confirmar) {
      confirmado = confirmar; conf.style.display = confirmar ? '' : 'none'; err.textContent = '';
      partes.forEach(function (x) { x.style.display = confirmar ? 'none' : ''; });
      btn.textContent = confirmar ? 'Sí, guardar' : 'Guardar';
      luego.textContent = confirmar ? 'Corregir' : 'Todavía no tengo NIT';
      if (!confirmar) num.focus();
    };
    var guardado = function (nit, razon) { S.perfil = { nit: nit, razonSocial: razon }; cerrar(); aviso('¡Listo! Tu NIT quedó registrado.'); };
    luego.addEventListener('click', function () {
      if (confirmado) { paso(false); return; }
      cerrar(); aviso('Sin NIT no puedes subir facturas. CONTAX te ayuda a sacarlo: escríbenos al WhatsApp.');
    });
    m.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var nit = num.value.replace(/\D/g, ''), razon = raz.value.trim().replace(/\s+/g, ' ');
      if (!/^\d{5,15}$/.test(nit)) { err.textContent = 'Escribe tu NIT (solo números).'; return; }
      if (razon.length < 3) { err.textContent = 'Escribe tu nombre o razón social.'; return; }
      // Segundo clic para confirmar: después ya no se puede cambiar desde el portal
      if (!confirmado) { m.querySelector('#nitConfNum').textContent = 'NIT ' + nit; m.querySelector('#nitConfRaz').textContent = razon; paso(true); return; }
      btn.disabled = true; luego.disabled = true; btn.textContent = 'Guardando…';
      var ref = db.collection('perfiles').doc(S.usuario.uid);
      var datos = { nit: nit, razonSocial: razon.slice(0, 160), creado: firebase.firestore.FieldValue.serverTimestamp() };
      ref.set(datos).then(function () { guardado(nit, razon); }, function (ex) {
        console.error(ex);
        // Si ya estaba registrado (por ejemplo, se guardó en otro intento), se toma el que está guardado
        ref.get().then(function (d) {
          if (d.exists) { var x = d.data(); guardado(x.nit, x.razonSocial); return; }
          throw ex;
        }).catch(function () {
          btn.disabled = false; luego.disabled = false; btn.textContent = 'Sí, guardar';
          err.textContent = 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.';
        });
      });
    });
  }

  function cargarScript(src, listo) {
    var s = document.createElement('script');
    s.src = src; s.onload = listo || null;
    s.onerror = function () { aviso('No se pudo cargar una parte del portal. Revisa tu conexión.'); };
    document.head.appendChild(s);
  }

  function pintarMenus() {
    var n = cuentas();
    document.getElementById('nav').innerHTML = menu().map(function (m) {
      if (m.sec) return '<span class="nav-sec">' + m.sec + '</span>';
      var c = n[m.id] ? '<span class="cuenta">' + n[m.id] + '</span>' : '';
      if (seccionOculta(m.seccion)) c = '<span class="cuenta oculta">Oculta</span>';
      return '<button class="nav-link' + (S.pagina === m.id ? ' active' : '') + '" data-ir="' + m.id + '">' + ic(m.i) + '<span>' + m.t + '</span>' + c + '</button>';
    }).join('') +
      '<div class="nav-pie"><img src="marca/logos/nummeros-logotipo-firma-claro.svg" alt="NUMMEROS by CONTAX">Portal CONTAX · v' + esc(C.version) + '</div>';
    var cb = document.querySelector('.hdr-campana'); if (cb) cb.classList.toggle('on', S.pagina === 'notificaciones');
    var sn = document.getElementById('subnav');
    if (sn) {
      sn.innerHTML = SUBNAV.map(function (m) {
        if (!seccionVisible(m[3])) return '';
        return '<button class="' + (S.pagina === m[0] ? 'on' : '') + '" data-ir="' + m[0] + '">' + ic(m[2]) + '<span>' + m[1] + '</span></button>';
      }).join('');
      var act = sn.querySelector('.on'); if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    var enMas = ['historial', 'documentos', 'reporte', 'preguntas', 'contacto', 'instalar', 'servicios', 'tutoriales'].indexOf(S.pagina) >= 0;
    document.getElementById('tabbar').innerHTML = TABS.map(function (t) {
      var on = t.id === S.pagina || (t.id === 'mas' && enMas);
      var nuevo = t.nuevo ? '<em class="tab-nuevo">Nuevo</em>' : '';
      return '<button class="' + (on ? 'on' : '') + '" ' + (t.id === 'mas' ? 'data-accion="mas"' : 'data-ir="' + t.id + '"') + '><i>' + ic(t.i) + nuevo + '</i>' + t.t + '</button>';
    }).join('');
  }

  function ir(p, sinHistorial) {
    if (!PAGINAS[p]) p = 'inicio';
    if ((p === 'servicios' || p === 'tutoriales') && !seccionVisible(p)) p = 'inicio';
    pararCarrusel();
    if (S.grafico) { S.grafico.destroy(); S.grafico = null; }
    S.pagina = p;
    pintarMenus();
    var el = document.getElementById('pagina');
    el.innerHTML = PAGINAS[p]() + pie();
    if (DESPUES[p]) DESPUES[p]();
    if (!sinHistorial) history.pushState(null, '', '#/' + p);
    else history.replaceState(null, '', '#/' + p);
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', function () {
    if (!S.datos) return;
    var h = (location.hash || '').replace('#/', '');
    ir(PAGINAS[h] ? h : 'inicio', true);
  });

  function pie() {
    return '<div class="pie-version"><img src="marca/logos/nummeros-logotipo-firma-' + (S.oscuro ? 'claro' : 'principal') + '.svg" alt="NUMMEROS by CONTAX">' +
      'Portal CONTAX · v' + esc(C.version) + (ultimaSync() ? ' · datos al ' + fechaTexto(ultimaSync()) : '') + '</div>';
  }
  function ultimaSync() { return (S.publico && S.publico.sincronizado) || (S.datos && S.datos.actualizado) || null; }
  function titulo(t, sub, extra) {
    return '<div class="pg-tit"><div><h1>' + t + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (extra || '') + '</div>';
  }
  /* v3.41 · Pantalla vacía con un clásico de la marca */
  function vacio(t, s) {
    var f = /busca|filtr|coincid|encontr/i.test(t + ' ' + (s || '')) ? 'arquimedes-pensando' : 'euclides-lentes';
    return '<div class="vacio"><span class="vacio-img"><img src="marca/clasicos/' + f + '.jpg" alt="" loading="lazy"></span><b>' + t + '</b>' + (s || '') + '</div>';
  }
  /* v3.41 · Esqueleto mientras carga (forma gris con brillo) */
  /* v3.46 · Esqueleto de tarjeta del manual NUMMEROS (.nm-esqueleto) */
  function esqueleto(filas) {
    var f = ''; for (var i = 0; i < (filas || 4); i++) f += '<div class="nm-fila-esq"><span class="nm-linea ' + ['', 'media', 'corta', 'media', ''][i % 5] + '"></span><span class="nm-linea corta"></span></div>';
    return '<div class="nm-esqueleto" role="status" aria-label="Cargando"><span class="nm-linea alta"></span>' + f + '</div>';
  }

  /* ── Bloques que se repiten ── */
  function alertaHabilitacion() {
    if (!S.datos || S.datos.habilitado !== false) return '';
    var u = S.datos.ultimaSemana;
    if (u) return '<div class="aviso error">' + ic('alerta') + '<div><b>La semana ' + esc(u.semana) + ' no fue habilitada por Yango (Bs 0)</b>' +
      (u.ganancias > 0 ? 'Generaste ' + bs(u.ganancias) + ' esa semana. Ese monto no se pierde: se suma a tu próxima semana habilitada y emites una sola factura por el total.' : 'No tuviste actividad esa semana.') +
      ' Si tienes pagos de semanas anteriores pendientes y emites tu factura, esos sí se te pagan.</div></div>';
    return '<div class="aviso error">' + ic('alerta') + '<div><b>Tu pago de esta semana no está habilitado por la app</b>' +
      'No cumpliste con las horas mínimas de Yango esta semana. Si tienes pagos de semanas anteriores pendientes y emites tu factura, esos sí se te pagan.</div></div>';
  }
  /* 3.37 · Cuenta regresiva del plazo para abrir el NIT (solo La Paz, desde su primer pago) */
  function plazoNit() {
    var d = S.datos, dias = C.plazoNitLaPaz || 30;
    if (!d || !d.esLaPaz || !d.primerPago) return null;
    // 3.38 · Si ya emitió alguna factura tiene NIT: no le corre el plazo (como en CONTROL)
    if ((d.historial || []).some(function (s) { var t = String(s.factura || '').trim(); return s.importe > 0 && t && !/RETEN|FALTA/i.test(t); })) return null;
    var p = d.primerPago.split('-'), ini = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])), vence = new Date(ini.getTime()); vence.setDate(vence.getDate() + dias);
    var hoy = new Date(); hoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    var f = function (x) { return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0') + '/' + x.getFullYear(); };
    return { quedan: Math.round((vence - hoy) / 864e5), vence: vence, venceTxt: f(vence), primerTxt: f(ini), dias: dias };
  }
  function alertaPlazoNit() {
    var z = plazoNit(); if (!z) return '';
    var d = S.datos, sinFac = (d.porEmitir || []), tieneNit = !!(S.perfil && S.perfil.nit);
    if (tieneNit && !sinFac.length) return '';   // ya tiene NIT y todo facturado: nada que avisar
    var total = Math.round(sinFac.reduce(function (t, s) { return t + s.importe; }, 0) * 100) / 100;
    var regularizar = sinFac.length ? ' Además debes emitir la factura de ' + (sinFac.length === 1 ? 'el pago que recibiste' : 'los ' + sinFac.length + ' pagos que recibiste') + ' sin factura (' + bs(total) + ').' : '';
    var boton = '<div class="acciones"><button class="btn chico" data-ir="facturas">' + ic('doc') + 'Subir mi factura</button></div>';
    if (z.quedan >= 0) {
      return '<div class="aviso alerta plazo-nit">' + ic('reloj') + '<div><b>' + (z.quedan === 0 ? 'Hoy vence tu plazo para abrir tu NIT' : 'Te ' + (z.quedan === 1 ? 'queda 1 día' : 'quedan ' + z.quedan + ' días') + ' para abrir tu NIT') + '</b>' +
        '<span class="plazo-cuenta" data-vence="' + z.vence.getTime() + '"></span>' +
        'Recibiste tu primer pago el ' + z.primerTxt + '. En La Paz se paga sin factura solo durante ' + z.dias + ' días, hasta el <b>' + z.venceTxt + '</b>. ' +
        'Si para esa fecha no abriste tu NIT, <b>todos tus pagos quedarán retenidos</b> hasta que emitas tus facturas, y también deberás regularizar los pagos que recibiste sin factura.' + regularizar + boton + '</div></div>';
    }
    return '<div class="aviso error plazo-nit">' + ic('alerta') + '<div><b>Venció tu plazo para abrir tu NIT (' + z.venceTxt + ')</b>' +
      'Tus pagos pendientes <b>quedan retenidos</b> hasta que emitas tu factura por cada semana.' + regularizar + ' Cuando tengas tu NIT, regístralo y sube tus facturas para volver a cobrar.' + boton + '</div></div>';
  }
  /* Cuenta regresiva en vivo (días, horas y minutos) */
  setInterval(function () {
    document.querySelectorAll('.plazo-cuenta[data-vence]').forEach(function (el) {
      var ms = Number(el.getAttribute('data-vence')) + 864e5 - Date.now(); if (ms < 0) { el.textContent = ''; return; }
      var dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5), mm = Math.floor(ms % 36e5 / 6e4);
      el.textContent = dd + ' d ' + String(hh).padStart(2, '0') + ' h ' + String(mm).padStart(2, '0') + ' min';
    });
  }, 1000);
  function tarjetaPoliza() {
    var form = formulario('polizas');
    if (S.datos.poliza) {
      return '<div class="aviso">' + ic('escudo') + '<div><b>Póliza de seguro presentada</b>Tu póliza está registrada. No tienes nada pendiente.</div></div>';
    }
    return '<div class="aviso alerta">' + ic('escudo') + '<div><b>Póliza de seguro no presentada</b>' +
      'Si tu póliza es de PATRIA ASEGURADORA no hace falta enviarla, pero sí debes llenar el formulario para que no se retengan tus pagos. Si es de otra aseguradora, preséntala con el mismo formulario.' +
      (form ? '<div class="acciones"><a class="btn chico" href="' + esc(prellenar(form.url)) + '" target="_blank" rel="noopener">' + ic('doc') + 'Llenar formulario de póliza</a></div>' : '') +
      '</div></div>';
  }
  function formulario(clave) {
    var f = (S.publico && S.publico.formularios) || [];
    for (var i = 0; i < f.length; i++) if (f[i].clave === clave) return f[i];
    return null;
  }

  /* ══════════ PÁGINAS ══════════ */
  var PAGINAS = {}, DESPUES = {};

  PAGINAS.inicio = function () {
    var d = S.datos, r = d.resumen || {};
    var pend = r.pendientes || { cantidad: 0, total: 0 }, pag = r.pagados || { cantidad: 0, total: 0 };
    var ultimo = (d.historial || [])[0];
    var tr = d.tramites || [];
    var enProceso = tr.filter(function (t) { return claseTramite(t) !== 'ok'; }).length;
    return '<div class="pg-inicio">' +
      alertaHabilitacion() + alertaPlazoNit() +
      '<div class="nm-inicio">' +
        '<section class="nm-inicio-hero"><div class="nm-patron" aria-hidden="true"></div>' +
          '<div class="nm-saludo"><small>Portal CONTAX</small><h1>Hola, ' + esc(primerNombre(d.nombre)) + '.</h1>' +
          '<p>' + (pend.cantidad ? 'Tienes ' + pend.cantidad + ' pago' + (pend.cantidad === 1 ? '' : 's') + ' pendiente' + (pend.cantidad === 1 ? '' : 's') + ' por ' + bs(pend.total) + '. Recuerda enviar tu factura hasta el jueves a las 18:00.' : 'No tienes pagos pendientes. Todo está al día.') + '</p></div>' +
          '<div class="nm-kpis">' +
            '<button class="nm-kpi" data-ir="pendientes"><small>Por cobrar</small><b>' + bs(pend.total) + '</b><em>' + pend.cantidad + ' semana' + (pend.cantidad === 1 ? '' : 's') + ' pendiente' + (pend.cantidad === 1 ? '' : 's') + '</em></button>' +
            '<button class="nm-kpi" data-ir="historial"><small>Último pago</small><b>' + (ultimo ? bs(ultimo.importe) : '—') + '</b><em>' + (ultimo ? esc(ultimo.fechaPago || '') : 'Sin pagos aún') + '</em></button>' +
            '<button class="nm-kpi" data-ir="reporte"><small>Total cobrado</small><b>' + bs(pag.total) + '</b><em>' + pag.cantidad + ' pago' + (pag.cantidad === 1 ? '' : 's') + '</em></button>' +
          '</div>' +
        '</section>' +
        (function () {
          // Una escultura distinta cada vez que entra
          var lista = S.oscuro ? FOTOS_OSCURO : FOTOS, f = lista[Math.floor(Math.random() * lista.length)];
          return '<figure class="nm-inicio-foto"><img src="marca/clasicos/' + f.img + '.jpg"' + (f.pos ? ' style="object-position:' + f.pos + '"' : '') + ' alt="' + f.nombre + ', escultura griega de mármol">' +
            '<div class="nm-hola-movil"><small>Portal CONTAX</small><b>Hola, ' + esc(nombreCompleto(d.nombre)) + '</b></div>' +
            '<figcaption>' + insignia(f) + '<div class="nm-frase">' + f.frase + '</div></figcaption></figure>';
        })() +
      '</div>' +
      (window.NM_NOTIF ? '<div class="solo-pc">' + window.NM_NOTIF.tarjeta() + '</div>' : '') +
      '<div id="carrusel"></div>' +
      '<div class="grid2">' +
        '<div class="card"><div class="h2">Póliza de seguro</div>' + tarjetaPoliza() + '</div>' +
        '<div class="card"><div class="h2">Mis trámites <small>' + (tr.length ? tr.length + ' en total' : '') + '</small></div>' +
          (tr.length
            ? '<p style="margin-bottom:12px">' + (enProceso ? 'Tienes <b>' + enProceso + '</b> trámite' + (enProceso === 1 ? '' : 's') + ' en proceso.' : 'Todos tus trámites están resueltos.') + '</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px"><span class="muted" style="font-size:13px">Último: ' + esc(tr[0].numero) + '</span>' + chipEstado(tr[0]) + '</div>'
            : '<p class="muted" style="margin-bottom:14px">Aún no enviaste ningún formulario. Desde aquí puedes pedir soporte, presentar tu póliza o solicitar devoluciones.</p>') +
          '<button class="btn sec chico" data-ir="tramites">Ver mis trámites</button></div>' +
      '</div></div>';
  };
  DESPUES.inicio = function () { pintarCarrusel(); animarCifras(document.getElementById('pagina')); };

  /* v3.47 · «SEM50G2026» → «50» (el banco escribe así la semana) */
  function numSemana(x) {
    var t = String(x == null ? '' : x).trim(), m = t.match(/SEM\D*0*(\d{1,2})/i) || t.match(/^\D*0*(\d{1,2})(?!\d)/);
    return m ? m[1] : t.slice(0, 4);
  }
  /* v3.43 · Recuadros que estaban en el inicio (en el celular salen en Pendientes) */
  function recuadrosCobro() {
    var d = S.datos, r = d.resumen || {}, pend = r.pendientes || { cantidad: 0, total: 0 }, pag = r.pagados || { cantidad: 0, total: 0 }, ultimo = (d.historial || [])[0];
    return '<div class="nm-kpis">' +
      '<div class="nm-kpi nm-relieve"><small>Por cobrar</small><b>' + bs(pend.total) + '</b><em>' + pend.cantidad + ' semana' + (pend.cantidad === 1 ? '' : 's') + ' pendiente' + (pend.cantidad === 1 ? '' : 's') + '</em></div>' +
      '<button class="nm-kpi" data-ir="historial"><small>Último pago</small><b>' + (ultimo ? bs(ultimo.importe) : '—') + '</b><em>' + (ultimo ? esc(ultimo.fechaPago || '') : 'Sin pagos aún') + '</em></button>' +
      '<button class="nm-kpi" data-ir="reporte"><small>Total cobrado</small><b>' + bs(pag.total) + '</b><em>' + pag.cantidad + ' pago' + (pag.cantidad === 1 ? '' : 's') + '</em></button>' +
    '</div>';
  }
  /* v3.43 · Datos para facturar y cuándo se paga (pestaña Guía; en la compu siguen también en Pendientes) */
  function bloquesGuia() {
    return '<div class="grid2">' +
        '<div class="card"><div class="h2">Datos para facturar</div>' +
          '<div class="dato"><span>Razón social</span><div><b>' + esc(C.facturacion.razonSocial) + '</b><button class="copiar" data-copiar="' + esc(C.facturacion.razonSocial) + '" aria-label="Copiar razón social" title="Copiar">' + ic('copiar') + '</button></div></div>' +
          '<div class="dato"><span>NIT</span><div><b class="num">' + esc(C.facturacion.nit) + '</b><button class="copiar" data-copiar="' + esc(C.facturacion.nit) + '" aria-label="Copiar NIT" title="Copiar">' + ic('copiar') + '</button></div></div>' +
        '</div>' +
        /* v3.46 · Infografía de pasos (manual NUMMEROS) */
        '<div class="card"><div class="h2">Cuándo se paga</div><ol class="nm-pasos">' +
          [['Emites tu factura', 'A ' + esc(C.facturacion.razonSocial) + ' por el importe exacto de cada semana.'],
           ['La subes al portal', 'En <b>Facturas</b>, hasta el <b>jueves a las 18:00</b>.'],
           ['La revisamos', 'Al instante ves si quedó aprobada u observada.'],
           ['Cobras', 'Por lo general el <b>viernes</b>; a veces el jueves después de las 19:00.']].map(function (p, i) {
            return '<li><span class="nm-paso-n">0' + (i + 1) + '</span><div><b>' + p[0] + '</b><small>' + p[1] + '</small></div></li>';
          }).join('') +
        '</ol><p class="nm-pasos-nota">' + ic('reloj') + '<span>Si tu factura llega después del jueves a las 18:00 y está correcta, se paga la semana siguiente.</span></p></div>' +
      '</div>';
  }
  PAGINAS.guia = function () {
    return titulo('Guía', 'Todo lo que necesitas para facturar y cobrar, y las dudas más comunes.') + bloquesGuia() + faqHTML(true);
  };
  DESPUES.guia = function () { DESPUES.preguntas(); };
  PAGINAS.pendientes = function () {
    var d = S.datos, lista = d.pendientes || [], r = (d.resumen || {}).pendientes || { total: 0 };
    return titulo('Pagos pendientes', 'Semanas registradas que todavía no fueron abonadas.') +
      alertaHabilitacion() + alertaPlazoNit() +
      '<div class="solo-movil pend-kpis">' + recuadrosCobro() + (lista.length ? '<button class="btn ancho pend-subir nm-accion" data-ir="facturas">' + ic('subir') + 'Subir factura</button>' : '') + '<button class="pend-guia" data-ir="guia">' + ic('info') + '<span><b>¿Cómo facturo y cuándo me pagan?</b>Datos para facturar y fechas de pago en la Guía</span>' + ic('flechaDer') + '</button></div>' +
      '<div class="solo-pc">' + bloquesGuia() + '</div>' +
      '<div class="card"><div class="h2">Detalle <small>' + lista.length + ' semana' + (lista.length === 1 ? '' : 's') + '</small></div>' +
        /* v3.44 · En el celular, cada semana es una fila limpia: semana, período e importe (sin «Pendiente» ni botón por fila) */
        (lista.length ? '<div class="pend-lista solo-movil">' + lista.map(function (p) {
            var u = String(p.estado || '').toUpperCase(), extra = !u.trim() || (/PENDIENTE/.test(u) && !/RECIB|ENVIADO|RETEN|OBSERV/.test(u)) ? '' : chipPendiente(p.estado), nota = p.tipo ? notaSemana(p) : '';
            return '<div class="pend-fila"><span class="pend-sem"><small>Semana</small><b class="num">' + esc(numSemana(p.semana)) + '</b></span>' +
              '<span class="pend-info"><b>' + esc(p.rango) + '</b>' + (extra ? '<span>' + extra + '</span>' : '') + (nota ? '<small>' + esc(nota) + '</small>' : '') + '</span>' +
              '<span class="pend-imp num">' + bs(p.importe) + '</span></div>';
          }).join('') + '<div class="pend-total"><span>Total por cobrar</span><b class="num">' + bs(r.total) + '</b></div></div>' : '') +
        (lista.length
          ? '<div class="tabla-caja tabla-movil solo-pc"><table><thead><tr><th>Semana</th><th>Período</th><th>Estado</th><th class="monto">Importe</th></tr></thead><tbody>' +
            lista.map(function (p) {
              return '<tr><td data-et="Semana"><b class="num">' + esc(p.semana) + '</b></td><td data-et="Período">' + esc(p.rango) + '</td>' +
                '<td data-et="Estado">' + chipPendiente(p.estado) + (p.tipo && notaSemana(p) ? '<small class="muted" style="display:block;margin-top:4px">' + esc(notaSemana(p)) + '</small>' : '') +
                  (!p.enPlanilla ? '<button class="btn sec chico" data-ir="facturas" style="margin-top:6px">' + ic('doc') + 'Adjuntar factura</button>' : '') + '</td><td class="monto" data-et="Importe">' + bs(p.importe) + '</td></tr>';
            }).join('') +
            '</tbody><tfoot><tr><td colspan="3">Total por cobrar</td><td class="monto" data-et="Total por cobrar">' + bs(r.total) + '</td></tr></tfoot></table></div>'
          : vacio('No tienes pagos pendientes', 'Cuando registremos una semana nueva aparecerá aquí.')) +
      '</div>';
  };

  DESPUES.pendientes = function () { animarCifras(document.querySelector('.pend-kpis')); };

  PAGINAS.historial = function () {
    var d = S.datos, lista = d.historial || [], r = (d.resumen || {}).pagados || { total: 0 };
    var todas = d.semanas || [];
    return titulo('Historial de pagos', 'Pagos que ya recibiste.') +
      (todas.length ? '<div class="card"><div class="h2">Todas tus semanas <small>' + todas.length + '</small></div>' +
        '<p class="muted" style="margin-bottom:12px">Cada semana que figura en las planillas de Yango, aunque haya salido en Bs 0.</p>' +
        '<div class="tabla-caja tabla-movil"><table><thead><tr><th>Semana</th><th>Período</th><th>Estado</th><th class="monto">Importe</th></tr></thead><tbody>' +
        todas.map(function (s) {
          var n = notaSemana(s);
          return '<tr><td data-et="Semana"><b class="num">' + esc(s.semana) + '</b></td><td data-et="Período">' + esc(s.rango) + '</td>' +
            '<td data-et="Estado">' + chipSemanaTipo(s) + (n ? '<small class="muted" style="display:block;margin-top:4px">' + esc(n) + '</small>' : '') + '</td><td class="monto" data-et="Importe">' + bs(s.importe) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' : '') +
      '<div class="card">' +
        (lista.length
          ? '<div class="tabla-caja tabla-movil"><table><thead><tr><th>Fecha de pago</th><th>Semana</th><th>Período</th><th class="monto">Importe</th></tr></thead><tbody>' +
            lista.map(function (p) {
              return '<tr><td data-et="Fecha de pago"><b>' + esc(p.fechaPago) + '</b></td><td data-et="Semana" class="num">' + esc(p.semana) + '</td>' +
                '<td data-et="Período">' + esc(p.rango) + '</td><td class="monto" data-et="Importe">' + bs(p.importe) + '</td></tr>';
            }).join('') +
            '</tbody><tfoot><tr><td colspan="3">Total cobrado</td><td class="monto" data-et="Total cobrado">' + bs(r.total) + '</td></tr></tfoot></table></div>'
          : vacio('Todavía no tienes pagos registrados')) +
      '</div>';
  };

  /* ── Cifras que giran como un contador y se detienen en el valor real ── */
  var CIFRAS_MS = 3000;
  function animarCifras(cont) {
    if (!cont || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var tira = ''; for (var v = 0; v < 3; v++) for (var d = 0; d < 10; d++) tira += d + '<br>';
    cont.querySelectorAll('.nm-kpi b').forEach(function (b) {
      var real = b.textContent;
      if (!/\d/.test(real)) return;
      var n = 0, html = '';
      for (var i = 0; i < real.length; i++) {
        var c = real.charAt(i);
        if (/\d/.test(c)) html += '<span class="nm-rod"><span class="nm-tira" data-d="' + c + '" style="transition-duration:' + (CIFRAS_MS - 700 + (n++ % 4) * 230) + 'ms">' + tira + '</span></span>';
        else html += '<span class="nm-sep">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>';
      }
      b.setAttribute('aria-label', real);
      b.classList.add('nm-cifra');
      b.innerHTML = html;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        b.querySelectorAll('.nm-tira').forEach(function (t) { t.style.transform = 'translateY(-' + ((20 + Number(t.getAttribute('data-d'))) * 1.1).toFixed(2) + 'em)'; });
      }); });
      setTimeout(function () { if (document.body.contains(b)) { b.textContent = real; b.classList.remove('nm-cifra'); b.removeAttribute('aria-label'); } }, CIFRAS_MS + 250);
    });
  }

  /* ── Reporte completo (se descarga en PDF con reporte.js) ── */
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var PERIODOS = [['todo', 'Todo'], ['anio', 'Este año'], ['6m', 'Últimos 6 meses'], ['3m', 'Últimos 3 meses']];
  /* v3.46 · En el celular los períodos van en una sola fila con nombres cortos */
  var PERIODOS_CORTO = { todo: 'Todo', anio: 'Este año', '6m': '6 meses', '3m': '3 meses' };
  function fechaDe(t) {
    var m = String(t || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (!m) return null;
    return new Date(m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  }
  function datosReporte(periodo) {
    var d = S.datos || {}, hoy = new Date(), desde = null;
    if (periodo === 'anio') desde = new Date(hoy.getFullYear(), 0, 1);
    if (periodo === '6m') desde = new Date(hoy.getFullYear(), hoy.getMonth() - 5, 1);
    if (periodo === '3m') desde = new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1);
    var hist = (d.historial || []).filter(function (p) { var f = fechaDe(p.fechaPago); return !desde || (f && f >= desde); });
    var total = hist.reduce(function (s, p) { return s + (numero(p.importe) || 0); }, 0);
    var mejor = hist.reduce(function (m, p) { return !m || (numero(p.importe) || 0) > (numero(m.importe) || 0) ? p : m; }, null);
    var porMes = {}, orden = [];
    hist.forEach(function (p) {
      var f = fechaDe(p.fechaPago); if (!f) return;
      var k = f.getFullYear() + '-' + (f.getMonth() < 9 ? '0' : '') + (f.getMonth() + 1);
      if (!porMes[k]) { porMes[k] = { clave: k, nombre: MESES[f.getMonth()] + ' ' + f.getFullYear(), corto: MESES[f.getMonth()].slice(0, 3) + ' ' + String(f.getFullYear()).slice(2), pagos: 0, total: 0 }; orden.push(k); }
      porMes[k].pagos++; porMes[k].total += numero(p.importe) || 0;
    });
    var meses = orden.sort().map(function (k) { return porMes[k]; });
    var pend = d.pendientes || [];
    return {
      periodo: periodo, nombrePeriodo: (PERIODOS.filter(function (x) { return x[0] === periodo; })[0] || PERIODOS[0])[1],
      desde: desde, hasta: hoy, datos: d, historial: hist, meses: meses, pendientes: pend, tramites: d.tramites || [],
      total: total, cantidad: hist.length, promedio: hist.length ? total / hist.length : null, mejor: mejor,
      totalPendiente: pend.reduce(function (s, p) { return s + (numero(p.importe) || 0); }, 0),
      sincronizado: ultimaSync()
    };
  }
  PAGINAS.reporte = function () {
    var R = datosReporte(S.periodo || 'todo'), d = R.datos;
    var fila = function (k, v) { return '<div class="dato"><span>' + k + '</span><div><b>' + v + '</b></div></div>'; };
    return titulo('Reporte', 'Toda tu información con CONTAX en un solo lugar.',
        '<button class="btn nm-accion rep-pdf" data-accion="pdf">' + ic('descargar') + '<span>Descargar </span>PDF</button>') +
      '<div class="segmento rep-seg" role="tablist" aria-label="Período del reporte">' + PERIODOS.map(function (p) {
        return '<button role="tab" aria-selected="' + (R.periodo === p[0]) + '" class="' + (R.periodo === p[0] ? 'on' : '') + '" data-periodo="' + p[0] + '"><span class="solo-pc">' + p[1] + '</span><span class="solo-movil">' + PERIODOS_CORTO[p[0]] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="grid2">' +
        '<div class="card"><div class="h2">Mis datos</div>' +
          fila('Nombre', esc(d.nombre)) +
          /* v3.47 · Banco y cuenta (los copia el robot desde BDYango) en vez del ID y el celular */
          fila('Banco', d.banco ? esc(d.banco) : '<span class="muted">Sin registrar</span>') +
          fila('N.º de cuenta', d.cuenta ? '<span class="num">' + esc(d.cuenta) + '</span>' : '<span class="muted">Sin registrar</span>') +
          fila('Pago habilitado por la app', d.habilitado === false ? '<span class="chip mal">No habilitado</span>' : '<span class="chip ok">Habilitado</span>') +
          fila('Póliza de seguro', d.poliza ? '<span class="chip ok">Presentada</span>' : '<span class="chip pend">No presentada</span>') +
        '</div>' +
        '<div class="nm-kpis rep-kpis">' +
          '<div class="nm-kpi nm-relieve"><small>Total cobrado</small><b>' + bs(R.total) + '</b><em>' + esc(R.nombrePeriodo.toLowerCase()) + '</em></div>' +
          '<div class="nm-kpi"><small>Pagos recibidos</small><b class="num">' + R.cantidad + '</b><em>semanas pagadas</em></div>' +
          '<div class="nm-kpi"><small>Promedio por pago</small><b>' + bs(R.promedio) + '</b><em>' + (R.mejor ? 'mejor: ' + bs(R.mejor.importe) : 'sin pagos aún') + '</em></div>' +
          '<div class="nm-kpi"><small>Por cobrar</small><b>' + bs(R.totalPendiente) + '</b><em>' + R.pendientes.length + ' semana' + (R.pendientes.length === 1 ? '' : 's') + '</em></div>' +
        '</div>' +
      '</div>' +
      '<div class="card"><div class="h2">Cobrado por mes <small>' + esc(R.nombrePeriodo) + '</small></div>' +
        (R.meses.length ? '<button type="button" class="grafico graf-ampliable" data-accion="grafGrande" aria-label="Ver el gráfico en pantalla completa"><canvas id="grafico" aria-label="Gráfico de lo cobrado por mes"></canvas><span class="graf-lupa">' + ic('ampliar') + 'Toca para ampliar</span></button>' +
          '<div class="tabla-caja rep-tabla" style="margin-top:16px"><table><thead><tr><th>Mes</th><th class="num">Pagos</th><th class="monto">Total</th></tr></thead><tbody>' +
          R.meses.slice().reverse().map(function (m) { return '<tr><td><b>' + m.nombre + '</b></td><td class="num">' + m.pagos + '</td><td class="monto">' + bs(m.total) + '</td></tr>'; }).join('') +
          '</tbody><tfoot><tr><td>Total</td><td class="num">' + R.cantidad + '</td><td class="monto">' + bs(R.total) + '</td></tr></tfoot></table></div>'
        : vacio('No hay pagos en este período', 'Prueba con "Todo".')) +
      '</div>' +
      '<div class="card"><div class="h2">Pagos pendientes <small>' + R.pendientes.length + '</small></div>' +
        (R.pendientes.length ? '<div class="tabla-caja rep-tabla"><table><thead><tr><th>Semana</th><th>Período</th><th class="monto">Importe</th><th>Estado</th></tr></thead><tbody>' +
          R.pendientes.map(function (p) { return '<tr><td data-et="Semana" class="num"><b>' + esc(numSemana(p.semana)) + '</b></td><td data-et="Período">' + esc(p.rango) + '</td><td class="monto" data-et="Importe">' + bs(p.importe) + '</td><td data-et="Estado">' + chipPendiente(p.estado) + '</td></tr>'; }).join('') +
          '</tbody><tfoot><tr><td colspan="2">Total por cobrar</td><td class="monto" data-et="Total por cobrar">' + bs(R.totalPendiente) + '</td><td></td></tr></tfoot></table></div>'
          : vacio('No tienes pagos pendientes')) +
      '</div>' +
      '<div class="card"><div class="h2">Pagos recibidos <small>' + R.cantidad + '</small></div>' +
        (R.cantidad ? '<div class="tabla-caja rep-tabla"><table><thead><tr><th>Fecha de pago</th><th>Semana</th><th class="rep-pc">Período</th><th class="monto">Importe</th></tr></thead><tbody>' +
          R.historial.map(function (p) { return '<tr><td data-et="Fecha de pago"><b>' + esc(p.fechaPago) + '</b></td><td data-et="Semana" class="num">' + esc(numSemana(p.semana)) + '</td><td class="rep-pc" data-et="Período">' + esc(p.rango) + '</td><td class="monto" data-et="Importe">' + bs(p.importe) + '</td></tr>'; }).join('') +
          '</tbody><tfoot><tr><td colspan="2">Total cobrado</td><td class="rep-pc"></td><td class="monto" data-et="Total cobrado">' + bs(R.total) + '</td></tr></tfoot></table></div>'
          : vacio('No hay pagos en este período')) +
      '</div>' +
      '<div class="card"><div class="h2">Trámites <small>' + R.tramites.length + '</small></div>' +
        (R.tramites.length ? '<div class="tabla-caja rep-tabla"><table><thead><tr><th>Número</th><th>Tipo</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>' +
          R.tramites.map(function (t) { return '<tr><td data-et="Número"><b class="num">' + esc(t.numero) + '</b></td><td data-et="Tipo">' + esc(t.tipo) + '</td><td data-et="Fecha">' + esc(String(t.fecha || '').slice(0, 10)) + '</td><td data-et="Estado">' + chipEstado(t) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : vacio('No tienes trámites')) +
      '</div>';
  };
  DESPUES.reporte = function () {
    animarCifras(document.getElementById('pagina'));
    var R = datosReporte(S.periodo || 'todo');
    var cv = document.getElementById('grafico');
    if (!cv || !R.meses.length) return;
    function dibujar() {
      if (!window.Chart) { setTimeout(dibujar, 300); return; }
      if (!document.body.contains(cv)) return;
      S.grafico = new Chart(cv, configGrafico(R, false));
    }
    dibujar();
  };
  /* v3.45 · Gráfico con degradado de marca, barras que crecen una tras otra y versión grande */
  var BARRAS_3D = {
    id: 'barras3d',
    beforeDatasetsDraw: function (ch) {
      var m = ch.getDatasetMeta(0); if (!m || !m.data) return;
      var c = ch.ctx, prof = ch.options.prof3d || 10;
      m.data.forEach(function (b) {
        var p = b.getProps(['x', 'y', 'base', 'width'], true), x0 = p.x - p.width / 2, x1 = p.x + p.width / 2, y = p.y, base = p.base;
        if (!(base - y > 1)) return;
        c.save();
        // sombra en el piso
        c.fillStyle = 'rgba(5,31,32,.12)'; c.beginPath(); c.moveTo(x0 + 2, base); c.lineTo(x1, base); c.lineTo(x1 + prof * 1.8, base - prof * .6); c.lineTo(x0 + prof * 1.8, base - prof * .6); c.closePath(); c.fill();
        // costado derecho
        c.fillStyle = S.oscuro ? '#5E8C72' : '#0B2B26'; c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 + prof, y - prof * .7); c.lineTo(x1 + prof, base - prof * .7); c.lineTo(x1, base); c.closePath(); c.fill();
        // cara de arriba
        c.fillStyle = S.oscuro ? '#FFFFFF' : '#8EB69B'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + prof, y - prof * .7); c.lineTo(x1 + prof, y - prof * .7); c.lineTo(x1, y); c.closePath(); c.fill();
        c.restore();
      });
    }
  };
  function configGrafico(R, grande) {
    var css = getComputedStyle(document.body);
    var suave = css.getPropertyValue('--nm-suave').trim(), borde = css.getPropertyValue('--nm-borde').trim();
    var top = S.oscuro ? '#DAF1DE' : '#2E6B5A', base = S.oscuro ? '#8EB69B' : '#163832';
    function degradado(ctx) {
      var a = ctx.chart.chartArea; if (!a) return base;
      var g = ctx.chart.ctx.createLinearGradient(0, a.bottom, 0, a.top); g.addColorStop(0, base); g.addColorStop(1, top); return g;
    }
    var fuente = { family: 'Questrial', size: grande ? 14 : 12 };
    return {
      type: 'bar',
      data: {
        labels: R.meses.map(function (m) { return grande ? m.nombre : m.corto; }),
        datasets: [{ label: 'Cobrado', data: R.meses.map(function (m) { return Math.round(m.total * 100) / 100; }),
          backgroundColor: degradado, hoverBackgroundColor: S.oscuro ? '#DAF1DE' : '#2E6B5A', borderRadius: 0, borderSkipped: false, maxBarThickness: grande ? 64 : 42, categoryPercentage: .62 }]
      },
      plugins: [BARRAS_3D],
      options: {
        prof3d: grande ? 16 : 11,
        layout: { padding: { top: grande ? 18 : 12, right: grande ? 18 : 12 } },
        maintainAspectRatio: false,
        animation: { duration: 900, easing: 'easeOutQuart', delay: function (c) { return c.type === 'data' && c.mode === 'default' ? c.dataIndex * 90 : 0; } },
        animations: { y: { from: function (c) { return c.chart.scales.y ? c.chart.scales.y.getPixelForValue(0) : 0; } } },
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0B2B26', titleColor: '#DAF1DE', bodyColor: '#fff', padding: 10, cornerRadius: 10, displayColors: false, titleFont: { family: 'Akshar', size: 14 }, bodyFont: { family: 'Akshar', size: 16 }, callbacks: { label: function (c) { return bs(c.parsed.y); } } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: suave, font: fuente } },
          y: { grid: { color: borde }, border: { display: false }, ticks: { color: suave, font: fuente, callback: function (v) { return 'Bs ' + v; } } }
        }
      }
    };
  }
  function graficoGrande() {
    if (!window.Chart) return;
    var R = datosReporte(S.periodo || 'todo'); if (!R.meses.length) return;
    var m = document.createElement('div');
    m.className = 'graf-full'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Cobrado por mes');
    m.innerHTML = '<div class="graf-full-cab"><div><small>Cobrado por mes</small><b>' + esc(R.nombrePeriodo) + ' · ' + bs(R.total) + '</b></div><button type="button" class="graf-full-x" aria-label="Cerrar">×</button></div><div class="graf-full-cv"><canvas></canvas></div>';
    document.body.appendChild(m);
    var ch = new Chart(m.querySelector('canvas'), configGrafico(R, true));
    function cerrar() { ch.destroy(); m.remove(); document.removeEventListener('keydown', esc_); }
    function esc_(e) { if (e.key === 'Escape') cerrar(); }
    m.querySelector('.graf-full-x').onclick = cerrar;
    document.addEventListener('keydown', esc_);
  }

  /* ── Trámites ── */
  /* Estado de un pago pendiente (sin emojis, con color) */
  function chipPendiente(e) {
    e = String(e || '').replace(/[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '').trim() || 'Pendiente';
    var u = e.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var c = /RETEN|RECHAZ|FALTA|NO HABIL|OBSERV|ANULAD|NO ENTRO|DEVUELTO/.test(u) ? 'mal' : /ENVIADO A PAGAR/.test(u) ? 'pend' : (/HABILITAD|APROBAD|RECIBID|PAGAD|LISTO/.test(u) ? 'ok' : 'pend');
    return '<span class="chip ' + c + '">' + esc(e) + '</span>';
  }
  function claseTramite(t) {
    var e = String(t.estado || '').toUpperCase(), r = String(t.resolucion || '').toUpperCase();
    if (/^RECHAZ|^ANULAD|VENCID/.test(e) || /^RECHAZ|^ANULAD/.test(r)) return 'mal';
    if (/^RESUELT|^CERRAD|VIGENTE|PAGAD|ABONAD/.test(e) || /^APROBAD/.test(r)) return 'ok';
    return 'pend';
  }
  function chipEstado(t) {
    var e = t.estado || (t.resolucion ? '' : 'Recibido');
    var h = '';
    if (e) h += '<span class="chip ' + (t.estado ? claseTramite({ estado: t.estado }) : 'neutro') + '">' + esc(e) + '</span> ';
    if (t.resolucion) h += '<span class="chip ' + claseTramite({ resolucion: t.resolucion }) + '">' + esc(t.resolucion) + '</span>';
    return h;
  }
  PAGINAS.tramites = function () {
    var tr = S.datos.tramites || [], forms = (S.publico && S.publico.formularios) || [];
    return titulo('Mis trámites', 'Los formularios que enviaste y en qué estado están. Se actualiza en cuanto CONTAX revisa tu caso.') +
      (forms.length ? '<div class="card"><div class="h2">Iniciar un trámite</div><div class="grid3">' +
        forms.map(function (f) {
          return '<div class="form-card"><div><b>' + esc(f.nombre) + '</b>' + (f.descripcion ? '<p>' + esc(f.descripcion) + '</p>' : '') + '</div>' +
            '<a class="btn chico" href="' + esc(prellenar(f.url)) + '" target="_blank" rel="noopener">' + ic('doc') + 'Abrir formulario</a></div>';
        }).join('') + '</div></div>' : '') +
      '<div class="card"><div class="h2">Historial de trámites <small>' + tr.length + '</small></div>' +
        (tr.length ? tr.map(function (t) {
          var filas = [];
          if (t.asunto) filas.push([t.etAsunto || 'Caso', t.asunto]);
          if (t.detalle) filas.push([t.etDetalle || 'Detalle', t.detalle]);
          if (t.motivo) filas.push(['Motivo', t.motivo]);
          if (t.fechaRespuesta) filas.push(['Última actualización', t.fechaRespuesta]);
          return '<article class="tramite ' + claseTramite(t) + '"><div class="tramite-cab"><span class="tramite-num">' + esc(t.numero) + '</span>' + chipEstado(t) +
            '<span class="tramite-fecha">' + esc(t.fecha) + '</span><span class="tramite-tipo">' + esc(t.tipo) + '</span></div>' +
            '<div class="tramite-cuerpo">' + filas.map(function (f) { return '<div class="tramite-fila"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') +
            (t.comentario ? '<div class="tramite-resp"><b>Respuesta de CONTAX</b>' + conEnlaces(t.comentario) + '</div>' : '') +
            '</div></article>';
        }).join('') : vacio('Aún no tienes trámites', 'Cuando envíes un formulario, su estado aparecerá aquí.')) +
      '</div>';
  };

  /* ── Preguntas frecuentes ── */
  PAGINAS.preguntas = function () {
    return titulo('Preguntas frecuentes', 'Respuestas rápidas a las dudas más comunes.') + faqHTML();
  };
  /* v3.45 · Las preguntas frecuentes también van dentro de la Guía */
  function faqHTML(conTitulo) {
    var cats = (S.publico && S.publico.preguntas) || [], enc = S.publico && S.publico.encuesta;
    return '<div class="card">' + (conTitulo ? '<div class="h2">Preguntas frecuentes</div>' : '') + '<div class="buscar">' + ic('buscar') + '<input id="buscarFaq" type="search" placeholder="Busca tu duda, por ejemplo: factura" aria-label="Buscar en preguntas"></div>' +
        '<div id="listaFaq">' + (cats.length ? cats.map(function (c) {
          return '<div class="faq-grupo"><div class="faq-cat">' + esc(c.nombre) + '</div>' + c.preguntas.map(function (q) {
            return '<details class="faq"><summary>' + esc(q.p) + '</summary><div>' + conEnlaces(q.r) + '</div></details>';
          }).join('') + '</div>';
        }).join('') : vacio('Todavía no hay preguntas publicadas', 'Escríbenos y con gusto te ayudamos.')) + '</div>' +
        '<div id="faqNada" hidden>' + vacio('No encontramos esa pregunta', 'Escríbenos por WhatsApp y te respondemos.') + '</div>' +
      '</div>' +
      (enc && enc.url ? '<div class="card" style="text-align:center"><div class="h2" style="justify-content:center">' + esc(enc.titulo || '¿Cómo te atendemos?') + '</div>' +
        '<p class="muted" style="max-width:52ch;margin:0 auto 14px">' + esc(enc.texto || '') + '</p>' +
        '<a class="btn" href="' + esc(prellenar(enc.url)) + '" target="_blank" rel="noopener">' + ic('estrella') + esc(String(enc.textoBoton || 'Calificar el servicio').replace(/[^\p{L}\p{N}\s.,¿?¡!]/gu, '').trim()) + '</a></div>' : '');
  };
  DESPUES.preguntas = function () {
    var inp = document.getElementById('buscarFaq');
    if (!inp) return;
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      var hay = 0;
      document.querySelectorAll('#listaFaq .faq-grupo').forEach(function (g) {
        var vis = 0;
        g.querySelectorAll('details').forEach(function (d) {
          var t = d.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
          var ok = !q || t.indexOf(q) >= 0;
          d.hidden = !ok; if (ok) { vis++; if (q) d.open = true; }
        });
        g.hidden = !vis; hay += vis;
      });
      document.getElementById('faqNada').hidden = hay > 0 || !q;
    });
  };

  /* ── Ayuda con tu facturación (servicios de CONTAX) ── */
  function marcaOculta(k) { return seccionOculta(k) ? '<div class="aviso alerta">' + ic('candado') + '<div><b>Vista previa: esta pestaña está oculta para los repartidores</b>Cuando esté lista, se publica cambiando secciones.' + k + ' a true en config.js.</div></div>' : ''; }
  var PLANES = [
    { id: 'facturacion', nombre: 'Facturación semanal', resumen: 'Nosotros emitimos tus facturas cada semana. Tú solo cobras.',
      incluye: ['Emitimos tu factura a Milthagor con el monto exacto de cada semana', 'La enviamos por ti, sin plazos perdidos', 'Te avisamos cuando está emitida', 'Guardamos tus facturas como respaldo'] },
    { id: 'completo', nombre: 'Servicio completo', destacado: true, resumen: 'Facturación + declaraciones de impuestos. Te olvidas de todo.',
      incluye: ['Todo lo del plan de Facturación semanal', 'Declaraciones mensuales de impuestos (IVA e IT)', 'Control de vencimientos para evitar multas', 'Atención prioritaria por WhatsApp'] }
  ];
  PAGINAS.servicios = function () {
    var d = S.datos || {};
    function pedir(plan) { return wa(C.whatsappGeneral, 'Hola CONTAX, soy ' + (d.nombre || '') + ' (ID ' + (d.id || '') + '). Quiero información del servicio "' + plan + '".'); }
    return marcaOculta('servicios') + titulo('Ayuda con tu facturación', 'Deja tus facturas e impuestos en manos de CONTAX y dedícate a repartir.') +
      '<section class="srv-hero"><div class="nm-patron oscuro" aria-hidden="true"></div><div class="srv-hero-txt"><small>CONTAX · Consultora contable</small>' +
        '<h2>¿Se te pasa el jueves sin enviar tu factura?</h2><p>Si no facturas a tiempo, tu pago se corre a la semana siguiente. Con nuestro servicio, tus facturas salen siempre a tiempo.</p></div></section>' +
      '<div class="srv-planes">' + PLANES.map(function (p) {
        return '<article class="srv-plan' + (p.destacado ? ' destacado' : '') + '">' + (p.destacado ? '<span class="srv-tag">Recomendado</span>' : '') +
          '<h3>' + p.nombre + '</h3><p class="muted">' + p.resumen + '</p><div class="srv-precio">Consulta el precio</div>' +
          '<ul>' + p.incluye.map(function (x) { return '<li>' + ic('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
          '<a class="btn ' + (p.destacado ? '' : 'sec') + ' ancho" href="' + pedir(p.nombre) + '" target="_blank" rel="noopener">' + ic('whatsapp') + 'Quiero este servicio</a></article>';
      }).join('') + '</div>' +
      '<div class="card"><div class="h2">¿Aún no tienes NIT?</div><p style="margin-bottom:14px">Te ayudamos a sacar tu <b>NIT</b>, tu <b>Matrícula de Comercio</b> y tu <b>ROE</b> para que puedas facturar.</p>' +
        '<a class="btn sec" href="' + pedir('Trámite de NIT, Matrícula y ROE') + '" target="_blank" rel="noopener">' + ic('whatsapp') + 'Quiero sacar mi NIT</a></div>';
  };

  /* ── Tutoriales (videos e imágenes) ── */
  var TUTORIALES = [
    { titulo: 'Cómo entrar al portal', texto: 'Con tu celular y tu ID de Yango.', tipo: 'Video' },
    { titulo: 'Instala el portal en tu celular', texto: 'Tenlo como una app más, en iPhone o Android.', tipo: 'Video' },
    { titulo: 'Activa las notificaciones', texto: 'Para enterarte cuando se carga tu semana.', tipo: 'Imágenes' },
    { titulo: 'Cómo emitir tu factura en el SIAT', texto: 'Paso a paso, a Milthagor S.R.L., NIT 550276028.', tipo: 'Video' },
    { titulo: 'Cómo pedir soporte por un pago', texto: 'Abre un trámite y sigue su respuesta.', tipo: 'Imágenes' },
    { titulo: 'Descarga tu reporte en PDF', texto: 'Todos tus pagos en un documento.', tipo: 'Imágenes' }
  ];
  function videoEmbebido(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
    return m ? '<iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" title="Video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>' : '';
  }
  PAGINAS.tutoriales = function () {
    var lista = (S.contenido && S.contenido.tutoriales && S.contenido.tutoriales.length) ? S.contenido.tutoriales.filter(vigente) : TUTORIALES;
    return marcaOculta('tutoriales') + titulo('Tutoriales', 'Aprende a usar el portal y a facturar, en videos cortos e imágenes.') +
      '<div class="tut-grid">' + lista.map(function (t) {
        var media = videoEmbebido(t.video) || (t.imagen ? '<img src="' + esc(t.imagen) + '" alt="" loading="lazy">' : '<div class="tut-pronto">' + ic(t.tipo === 'Imágenes' ? 'imagen' : 'video') + '<span>Próximamente</span></div>');
        return '<article class="tut"><div class="tut-media">' + media + '</div><div class="tut-txt"><span class="chip neutro">' + esc(t.tipo || (t.video ? 'Video' : 'Imágenes')) + '</span><b>' + esc(t.titulo) + '</b><p class="muted">' + esc(t.texto || '') + '</p></div></article>';
      }).join('') + '</div>';
  };

  /* ── Contacto ── */
  PAGINAS.contacto = function () {
    return titulo('Contacto', 'Estamos para ayudarte.') +
      '<div class="grid2">' +
        '<div class="wa-card"><span class="et">Consultas</span><span class="tel">' + telVisible(C.whatsappGeneral) + '</span>' +
          '<p class="muted">Dudas sobre tus pagos, trámites, NIT, Matrícula de Comercio o ROE.</p>' +
          '<a class="btn wa" href="' + wa(C.whatsappGeneral, 'Hola CONTAX, soy ' + (S.datos.nombre || '') + ' (ID ' + (S.datos.id || '') + ').') + '" target="_blank" rel="noopener">' + ic('whatsapp') + 'Escribir por WhatsApp</a></div>' +
        /* v3.45 · Telegram (el chatbot de CONTAX); el usuario del bot va en config.js → telegramChatbot */
        '<div class="wa-card tg-card"><span class="et">Telegram · Asistente de CONTAX</span><span class="tel">' + (C.telegramChatbot ? '@' + esc(C.telegramChatbot) : 'Muy pronto') + '</span>' +
          '<p class="muted">Pregunta lo que necesites a cualquier hora: te responde nuestro asistente y, si hace falta, te pasa con una persona.</p>' +
          (C.telegramChatbot ? '<a class="btn tg" href="https://t.me/' + encodeURIComponent(C.telegramChatbot) + '?start=portal" target="_blank" rel="noopener">' + ic('telegram') + 'Escribir por Telegram</a>'
            : '<span class="btn tg" aria-disabled="true">' + ic('telegram') + 'Muy pronto en Telegram</span>') + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><div class="h2">Antes de escribirnos</div><ul class="reglas">' +
        '<li>' + ic('info') + '<span>Revisa la <b>Guía</b>: ahí están las dudas más comunes.</span></li>' +
        '<li>' + ic('tramites') + '<span>Para un problema con un pago, abre un trámite de <b>Soporte</b> en <b>Mis trámites</b>. Así queda registrado y ves la respuesta.</span></li>' +
        '<li>' + ic('reloj') + '<span>Tus datos en el portal se actualizan cada 15 minutos.</span></li>' +
      '</ul></div>';
  };

  /* ── Instalar en el celular ── */
  var eventoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); eventoInstalar = e; });
  PAGINAS.instalar = function () {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return titulo('Instalar en tu celular', 'Tenlo como una app más, con su ícono en tu pantalla.') +
      (eventoInstalar ? '<div class="card"><button class="btn" data-accion="instalar">' + ic('instalar') + 'Instalar ahora</button></div>' : '') +
      '<div class="grid2">' +
        '<div class="card"><div class="h2">iPhone ' + (ios ? '<span class="chip ok">Tu celular</span>' : '') + '</div><ol class="pasos">' +
          '<li>Abre este portal en <b>Safari</b>.</li><li>Toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li>' +
          '<li>Elige <b>Agregar a pantalla de inicio</b>.</li><li>Toca <b>Agregar</b>. Listo: aparece el ícono de NUMMEROS.</li></ol></div>' +
        '<div class="card"><div class="h2">Android ' + (!ios ? '<span class="chip ok">Tu celular</span>' : '') + '</div><ol class="pasos">' +
          '<li>Abre este portal en <b>Chrome</b>.</li><li>Toca los <b>tres puntos</b> arriba a la derecha.</li>' +
          '<li>Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li><li>Confirma. Listo.</li></ol></div>' +
      '</div>';
  };

  /* Botón ocupado: anillo que gira con la N al centro y el texto "Descargando" (mínimo 2 segundos) */
  function anilloBoton(btn, texto) {
    var original = btn.innerHTML;
    btn.disabled = true; btn.classList.add('ocupado');
    btn.innerHTML = '<span class="nm-anillo nm-anillo-chico"><svg class="nm-giro" viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle class="nm-pista" cx="18" cy="18" r="15.9"></circle><circle class="nm-arco" cx="18" cy="18" r="15.9"></circle></svg>' +
      '<span class="nm-n-centro"><svg viewBox="0 0 546 728" aria-hidden="true"><path d="' + N_PATH + '"></path></svg></span></span>' + esc(texto || 'Descargando');
    var desde = Date.now();
    return function listo() {
      setTimeout(function () { btn.disabled = false; btn.classList.remove('ocupado'); btn.innerHTML = original; }, Math.max(0, 2000 - (Date.now() - desde)));
    };
  }
  function descargarPDF(btn) {
    var R = datosReporte(S.periodo || 'todo');
    var listo = anilloBoton(btn, 'Descargando'), desde = Date.now();
    function generar() {
      // La animación dura al menos 2 segundos antes de bajar el archivo
      setTimeout(function () {
        window.NM_PDF.generar(R, API).then(listo, function (e) { console.error(e); listo(); aviso('No se pudo generar el PDF. Intenta de nuevo.'); });
      }, Math.max(0, 1700 - (Date.now() - desde)));
    }
    if (window.NM_PDF) generar(); else cargarScript('reporte.js?v=' + C.version, generar);
  }

  /* ── Hoja "Más" del celular ── */
  function abrirMas() {
    var h = document.createElement('div');
    h.className = 'hoja-mas'; h.id = 'hojaMas';
    h.innerHTML = '<div class="fondo" data-accion="cerrarMas"></div><div class="hoja" role="dialog" aria-label="Más opciones"><div class="agarre"></div>' +
      /* v3.43 · «Más» en mosaico; el modo oscuro, salir y las notificaciones ya están fijos arriba */
      '<div class="mas-tit">Más opciones</div><div class="mas-grid">' +
      [['contacto', 'Nuestro contacto', 'contacto', '', 'Pide nuestros servicios', 1], ['historial', 'Historial', 'historial', '', 'Pagos que ya recibiste'], ['reporte', 'Reporte', 'resumen', '', 'Resumen y PDF'], ['documentos', 'Mis documentos', 'doc', '', 'NIT, matrícula, ROE…'], ['servicios', 'Ayuda con tu facturación', 'factura', 'servicios', 'CONTAX te ayuda'], ['tutoriales', 'Tutoriales', 'video', 'tutoriales', 'Videos paso a paso'], ['preguntas', 'Preguntas', 'preguntas', '', 'Dudas frecuentes'], ['instalar', 'Instalar en el celular', 'instalar', '', 'Ábrelo como app']].map(function (m) {
        if (!seccionVisible(m[3])) return '';
        return '<button class="mas-item' + (m[5] ? ' destacado' : '') + (S.pagina === m[0] ? ' on' : '') + '" data-ir="' + m[0] + '"><i>' + ic(m[2]) + '</i><b>' + m[1] + '</b><small>' + m[4] + '</small>' + (seccionOculta(m[3]) ? '<span class="cuenta oculta">Oculta</span>' : '') + '</button>';
      }).join('') + '</div></div>';
    document.body.appendChild(h);
  }
  function cerrarMas() { var h = document.getElementById('hojaMas'); if (h) h.remove(); }

  /* ── Carrusel de anuncios ── */
  function pintarCarrusel() {
    var lista = (S.publico && S.publico.anuncios) || [];
    var cont = document.getElementById('carrusel');
    if (!cont || !lista.length) return;
    cont.className = 'carrusel';
    cont.setAttribute('aria-label', 'Anuncios de CONTAX');
    cont.innerHTML = lista.map(function (a, i) {
      var img = '<img src="' + esc(a.imagen) + '" alt="' + esc(a.titulo || 'Anuncio de CONTAX') + '" loading="lazy">';
      return '<div class="slide' + (i ? '' : ' on') + '" style="--fondo:url(\'' + esc(a.imagen) + '\')">' + (a.link ? '<a href="' + esc(a.link) + '" target="_blank" rel="noopener">' + img + '</a>' : img) + '</div>';
    }).join('') + (lista.length > 1
      ? '<button class="flecha izq" aria-label="Anterior" data-mover="-1">' + ic('flechaIzq') + '</button><button class="flecha der" aria-label="Siguiente" data-mover="1">' + ic('flechaDer') + '</button>' +
        '<div class="puntos">' + lista.map(function (a, i) { return '<button class="' + (i ? '' : 'on') + '" data-ir-slide="' + i + '" aria-label="Anuncio ' + (i + 1) + '"></button>'; }).join('') + '</div>'
      : '');
    if (lista.length < 2) return;
    var actual = 0;
    function mostrar(n) {
      actual = (n + lista.length) % lista.length;
      cont.querySelectorAll('.slide').forEach(function (s, i) { s.classList.toggle('on', i === actual); });
      cont.querySelectorAll('.puntos button').forEach(function (s, i) { s.classList.toggle('on', i === actual); });
    }
    function reiniciar() { pararCarrusel(); S.carrusel = setInterval(function () { mostrar(actual + 1); }, 5000); }
    cont.addEventListener('click', function (e) {
      var m = e.target.closest('[data-mover]'), p = e.target.closest('[data-ir-slide]');
      if (m) { mostrar(actual + Number(m.getAttribute('data-mover'))); reiniciar(); }
      if (p) { mostrar(Number(p.getAttribute('data-ir-slide'))); reiniciar(); }
    });
    var x0 = null;
    cont.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    cont.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { mostrar(actual + (dx < 0 ? 1 : -1)); reiniciar(); }
      x0 = null;
    });
    reiniciar();
  }
  function pararCarrusel() { if (S.carrusel) { clearInterval(S.carrusel); S.carrusel = null; } }

  /* ── Avisos emergentes de CONTAX ── */
  function mostrarAvisos() {
    var vistos = {};
    try { vistos = JSON.parse(leer('nm_avisos_' + (S.datos.id || '')) || '{}'); } catch (e) {}
    var cola = (S.datos.avisos || []).filter(function (a) {
      if (a.frecuencia === 'CADA INGRESO') return true;
      if (S.lecturas[a.codigo]) return false;
      if (a.frecuencia === 'UNA VEZ' && vistos[a.codigo]) return false;
      return true;
    });
    mostrarAviso(cola, 0, vistos);
  }
  function mostrarAviso(cola, i, vistos) {
    if (i >= cola.length) return;
    var a = cola[i], tipo = /^(INFO|IMPORTANTE|URGENTE)$/.test(a.tipo) ? a.tipo : 'INFO';
    var nombres = { INFO: 'Información', IMPORTANTE: 'Aviso importante', URGENTE: 'Aviso urgente' };
    var obligado = tipo === 'URGENTE' || a.frecuencia === 'HASTA QUE CONFIRME';
    var m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<div class="modal-caja" role="dialog" aria-modal="true" aria-labelledby="avisoTit">' +
      '<div class="modal-cab ' + tipo + '"><div class="nm-patron oscuro" aria-hidden="true"></div>' +
        '<div class="modal-fila"><img class="iso" src="marca/logos/nummeros-isotipo-blanco.svg" alt="">' +
        '<span class="modal-chip">' + ic(tipo === 'INFO' ? 'info' : 'alerta') + nombres[tipo] + '</span>' +
        (obligado ? '' : '<button class="modal-x" aria-label="Cerrar" data-cerrar>×</button>') + '</div>' +
        '<h3 id="avisoTit">' + esc(a.titulo || nombres[tipo]) + '</h3></div>' +
      (a.imagen ? '<img src="' + esc(a.imagen) + '" alt="">' : '') +
      (a.mensaje ? '<div class="modal-cuerpo">' + formatoAviso(a.mensaje) + '</div>' : '') +
      '<div class="modal-pie">' + (a.botonLink ? '<a class="btn sec" href="' + esc(a.botonLink) + '" target="_blank" rel="noopener">' + esc(a.botonTexto || 'Ver más') + '</a>' : '') +
      '<button class="btn" data-ok>Entendido</button></div>' +
      '<div class="modal-firma"><b>CONTAX · NUMMEROS</b><span>' + (cola.length > 1 ? 'Aviso ' + (i + 1) + ' de ' + cola.length : 'Comunicado oficial') + '</span></div></div>';
    document.body.appendChild(m);
    function cerrar(confirmo) {
      if (confirmo || a.frecuencia === 'UNA VEZ') {
        vistos[a.codigo] = Date.now();
        guardar('nm_avisos_' + (S.datos.id || ''), JSON.stringify(vistos));
      }
      if (confirmo && a.frecuencia !== 'CADA INGRESO' && !DEMO && !a.previa) {
        db.collection('repartidores').doc(S.usuario.uid).collection('lecturas').doc(a.codigo)
          .set({ fecha: firebase.firestore.FieldValue.serverTimestamp(), titulo: String(a.titulo || '').slice(0, 200),
            codigo: a.codigo, id: String(S.datos.id || ''), nombre: String(S.datos.nombre || '').slice(0, 120) })
          .catch(function (e) { console.warn('No se pudo registrar la lectura', e); });
      }
      m.remove();
      mostrarAviso(cola, i + 1, vistos);
    }
    m.querySelector('[data-ok]').addEventListener('click', function () { cerrar(true); });
    var x = m.querySelector('[data-cerrar]');
    if (x) x.addEventListener('click', function () { cerrar(false); });
    if (!obligado) m.addEventListener('click', function (e) { if (e.target === m) cerrar(false); });
    m.querySelector('[data-ok]').focus();
  }

  /* ══════════ CLICS (un solo escuchador para todo) ══════════ */
  document.addEventListener('click', function (e) {
    var irA = e.target.closest('[data-ir]');
    if (irA) { e.preventDefault(); cerrarMas(); ir(irA.getAttribute('data-ir')); return; }
    var c = e.target.closest('[data-copiar]');
    if (c) {
      var t = c.getAttribute('data-copiar');
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { aviso('Copiado: ' + t); }, function () { aviso(t); });
      return;
    }
    var per = e.target.closest('[data-periodo]');
    if (per) { S.periodo = per.getAttribute('data-periodo'); ir('reporte', true); return; }
    var a = e.target.closest('[data-accion]');
    if (!a) return;
    var acc = a.getAttribute('data-accion');
    if (acc === 'salir') { cerrarMas(); salir(); }
    else if (acc === 'mas') abrirMas();
    else if (acc === 'grafGrande') graficoGrande();
    else if (acc === 'campana') { cerrarMas(); ir(S.pagina === 'notificaciones' ? 'inicio' : 'notificaciones'); }
    else if (acc === 'cerrarMas') cerrarMas();
    else if (acc === 'recargar') location.reload();
    else if (acc === 'pdf') descargarPDF(a);
    else if (acc === 'sinid') {
      var celSinId = limpiarCelular((document.getElementById('cel') || {}).value || '');
      var txtSinId = 'Hola CONTAX, no recuerdo mi ID de Yango para entrar al Portal CONTAX.' + (/^591\d{8}$/.test(celSinId) ? ' Mi celular registrado es ' + telVisible(celSinId) + '.' : '') + ' Mi nombre completo es: ';
      window.open(wa(C.whatsappGeneral, txtSinId), '_blank', 'noopener');
    }
    else if (acc === 'instalar' && eventoInstalar) { eventoInstalar.prompt(); eventoInstalar = null; }
    else if (acc === 'tema') {
      S.oscuro = !S.oscuro; guardar('nm_oscuro', S.oscuro ? '1' : '0'); aplicarTema(); cerrarMas();
      if (S.datos) { var p = S.pagina; arrancarApp(); ir(p, true); } else pintarLogin();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMas(); });

  /* ══════════ MODO DEMOSTRACIÓN ══════════ */
  function cargarDemo() {
    var hoy = new Date();
    S.datos = {
      id: '27391057', nombre: 'JUAN CARLOS PÉREZ ROCA', celular: leer('nm_ultimo_celular') || '59170000000', banco: 'BANCO GANADERO', cuenta: '1051234567',
      habilitado: true, poliza: false, actualizado: hoy.toISOString(),
      pendientes: [
        { semana: '41', rango: '06/10 al 12/10', importe: 415.2, estado: 'Pendiente' },
        { semana: '40', rango: '29/09 al 05/10', importe: 512.8, estado: 'Factura recibida' },
        { semana: '39', rango: '22/09 al 28/09', importe: 317.5, estado: 'Falta factura' }
      ],
      historial: [
        { fechaPago: '03/10/2026', semana: '38', rango: '15/09 al 21/09', importe: 486 },
        { fechaPago: '26/09/2026', semana: '37', rango: '08/09 al 14/09', importe: 538.4 },
        { fechaPago: '19/09/2026', semana: '36', rango: '01/09 al 07/09', importe: 402.1 },
        { fechaPago: '12/09/2026', semana: '35', rango: '25/08 al 31/08', importe: 611.9 },
        { fechaPago: '05/09/2026', semana: '34', rango: '18/08 al 24/08', importe: 455 },
        { fechaPago: '29/08/2026', semana: '33', rango: '11/08 al 17/08', importe: 389.7 }
      ],
      tramites: [
        { numero: 'SOP-0142', tipo: 'Soporte – Problemas con pagos', fecha: '08/10/2026 10:12', asunto: 'No me llegó el pago de la semana 37', detalle: '001245', estado: 'En revisión', resolucion: '', comentario: 'Estamos verificando con Milthagor. Te respondemos hasta el viernes.', fechaRespuesta: '09/10/2026' },
        { numero: 'POL-0087', tipo: 'Póliza de Seguro', fecha: '15/09/2026 18:40', asunto: 'Seguros Illimani', etAsunto: 'Aseguradora', detalle: '15/09/2027', etDetalle: 'Vence el', estado: 'Vigente', resolucion: 'APROBADA', comentario: '' }
      ],
      avisos: [{ codigo: 'demo1', titulo: 'COMUNICADO OFICIAL - FACTURACIÓN SEMANA 40', mensaje: 'Estimados Repartidores,\n\nNuestro portal **ya se encuentra actualizado** con la información de facturación de la **Semana 40 (Del 28 de Septiembre al 04 de Octubre 2026)**.\n\nAdicionalmente, podrán revisar si cuentan con **facturas pendientes** de emisión para sus pagos correspondientes.', tipo: 'IMPORTANTE', frecuencia: 'CADA INGRESO' }]
    };
    S.datos.resumen = {
      pendientes: { cantidad: 3, total: 415.2 + 512.8 + 317.5 },
      pagados: { cantidad: 6, total: 486 + 538.4 + 402.1 + 611.9 + 455 + 389.7 }
    };
    S.publico = {
      totalRepartidores: 3376,
      formularios: [
        { clave: 'soporte', nombre: 'Soporte – Problemas con pagos', descripcion: 'Si un pago no te llegó o el monto no cuadra.', url: '#' },
        { clave: 'polizas', nombre: 'Póliza de seguro', descripcion: 'Presenta o actualiza tu póliza.', url: '#' },
        { clave: 'devolucion', nombre: 'Devolución de saldos', descripcion: 'Solicita la devolución de un saldo a tu favor.', url: '#' }
      ],
      preguntas: [
        { nombre: 'Pagos', preguntas: [
          { p: '¿Qué significa que mi pago está "Pendiente"?', r: 'Que tu pago ya está registrado y en proceso, pero todavía no fue abonado. Cuando se pague, pasa a tu Historial.' },
          { p: 'Mi pago no aparece en el portal, ¿qué hago?', r: 'Revisa en Mis facturas que tu factura esté Aprobada (Pre-aprobada significa que todavía se está verificando en Impuestos Nacionales). Si pasaron más de 48 horas, abre un trámite de Soporte.' } ] },
        { nombre: 'Facturación', preguntas: [
          { p: '¿Dónde envío mis facturas?', r: 'En la sección Mis facturas del portal: subes el PDF, una foto o una captura y ves su estado al instante.' },
          { p: 'No tengo NIT, ¿pueden ayudarme?', r: 'Sí. CONTAX te ayuda a obtener tu NIT, Matrícula de Comercio y ROE. Escríbenos al WhatsApp 69021969.' } ] }
      ],
      encuesta: { titulo: '¿Cómo te atendemos?', texto: 'Tu opinión nos ayuda a mejorar. Son 2 minutos.', textoBoton: 'Calificar el servicio', url: '#' }
    };
    S.lecturas = {};
    S.perfil = { nit: '1234567', razonSocial: S.datos.nombre || 'REPARTIDOR DE EJEMPLO' };
    aplicarContenido({
      anuncios: [
        { id: 'a1', activo: true, orden: 1, titulo: 'Contax Consultora', fuente: 'subida:a1', imagen: 'anuncios/1XLpL88BPof26oe3QF5_uesfbYb-tIp6o.png', link: '' },
        { id: 'a2', activo: true, orden: 2, titulo: 'Yango', fuente: 'subida:a2', imagen: 'anuncios/1JevTkXmhsnqU5YlGFN-QdjSu9-5KJ1g_.png', link: '' },
        { id: 'a3', activo: false, orden: 3, titulo: 'Junkers Car Wash', fuente: 'subida:a3', imagen: 'anuncios/1N-DSwktSwuFcOBW_DQQVUK2VRnis5y4p.png', link: 'https://wa.me/59169021969', hasta: '2026-12-31' }
      ],
      avisos: S.datos.avisos.map(function (a) { return Object.assign({ id: 'v1', activo: true, paraQuien: 'TODOS' }, a); }),
      preguntas: [].concat.apply([], S.publico.preguntas.map(function (c, i) { return c.preguntas.map(function (q, j) { return { id: 'q' + i + j, activo: true, categoria: c.nombre, p: q.p, r: q.r, orden: j + 1 }; }); }))
    });
    mostrarCarga();
    trasCarga(arrancarApp);
  }

  /* Lo que usan facturas.js, reporte.js, chat.js y notificaciones.js */
  var API = window.NM = {
    S: S, C: C, DEMO: DEMO, db: function () { return db; }, auth: function () { return auth; },
    esc: esc, ic: ic, bs: bs, numero: numero, titulo: titulo, vacio: vacio, esqueleto: esqueleto, aviso: aviso, ir: ir,
    PAGINAS: PAGINAS, DESPUES: DESPUES, formatoAviso: formatoAviso, telVisible: telVisible,
    aplicarContenido: aplicarContenido, vigente: vigente, idSeguro: idSeguro, cargarScript: cargarScript, pedirNit: pedirNit,
    fechaTexto: fechaTexto, chipEstado: chipEstado, anilloBoton: anilloBoton,
    previaAviso: function (a) { mostrarAviso([Object.assign({ previa: true, codigo: 'previa' }, a)], 0, {}); },
    refrescar: function () { var p = S.pagina; arrancarApp(); ir(p, true); }
  };

  iniciar();
})();

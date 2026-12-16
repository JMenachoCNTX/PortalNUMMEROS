/* ══════════════════════════════════════════════════════════
   CONFIGURACIÓN DEL PORTAL CONTAX
   Lo único que normalmente se cambia a mano está aquí.
   ══════════════════════════════════════════════════════════ */
window.PORTAL = {
  version: '3.48',
  /* 3.37 · La Paz: días para abrir el NIT desde su primer pago (igual que CONTROL → La Paz · plazo NIT) */
  plazoNitLaPaz: 30,

  /* true = el portal muestra «EN MANTENIMIENTO» y nadie entra (el equipo prueba con ?probar=1 en la dirección) */
  mantenimiento: false,

  /* Datos de tu proyecto de Firebase (Consola de Firebase → ⚙ Configuración
     del proyecto → Tus apps → Web). Estos datos NO son secretos: Google los
     diseñó para ir en la página. Mientras digan 'PEGAR', el portal funciona
     en MODO DEMOSTRACIÓN con datos de ejemplo. */
  firebase: {
    apiKey: 'AIzaSyBh_NxhM5h6x--ZwxwoUCYf0yhW7Mt9k_A',
    authDomain: 'portal-nummeros.firebaseapp.com',
    projectId: 'portal-nummeros',
    storageBucket: 'portal-nummeros.firebasestorage.app',
    messagingSenderId: '924886635369',
    appId: '1:924886635369:web:48f940d324d4dfb518e3f8'
  },

  /* Cómo se arma el usuario de cada repartidor en Firebase.
     IMPORTANTE: debe ser igual a sync/config.mjs. No lo cambies después
     de la primera sincronización. */
  dominioUsuarios: 'repartidores.portalnummeros.app',

  /* Bot de Telegram de CONTAX (usuario sin @, p. ej. 'ContaxAvisosBot'). Vacío = no se muestra en Notificaciones. */
  telegramBot: '',

  /* Chatbot de CONTAX en Telegram para escribirnos (usuario sin @, p. ej. 'ContaxBot'). Vacío = el botón dice «Muy pronto». */
  telegramChatbot: '',

  /* Asistente con IA (DeepSeek a través de Cloudflare). Vacío = apagado. */
  ia: { url: 'https://portal-nummeros-ia.jhonnymenacho04.workers.dev' },

  /* Pestañas en preparación: false = ocultas para los repartidores. Pon true para publicarlas. */
  secciones: { tutoriales: false, servicios: false },

  whatsappGeneral: '59169021969',   // consultas
  whatsappFacturas: '59175854243',  // solo recibe facturas en PDF

  facturacion: {
    razonSocial: 'MILTHAGOR S.R.L.',
    nit: '550276028'
  },

  /* De dónde salen los pagos: 'sheets' = Google Sheets (robot sync/), como hoy.
     'control' = colección «semanas» que llena CONTROL (estados Pendiente, Enviado a pagar, Pagado, No habilitado).
     Se cambia a 'control' el mismo día que CONTROL (ver INTEGRACION-NUCLEO-YANGO.md). */
  fuentePagos: 'control',
  /* Mis documentos: vigencia que debe tener la Matrícula de Comercio de la gestión actual,
     cuántos meses de declaraciones se muestran y desde qué mes se piden (los anteriores no),
     gestión de los estados financieros y desde qué fecha se piden (antes solo se avisa) */
  documentos: { matriculaHasta: '2027-05-31', meses: 6, declaracionesDesde: '2026-10', gestionEEFF: '2026', eeffDesde: '2027-01-01' },
  reglasPago: [
    'Las facturas se reciben hasta el jueves antes de las 18:00. Si llegan después y están correctas, se pagan la semana siguiente.',
    'Los pagos los realiza Milthagor S.R.L., por lo general los viernes. A veces se adelantan al jueves después de las 19:00.',
    'Sube tu factura en PDF, foto o captura en «Mis facturas». Ahí ves al instante si fue aprobada u observada.'
  ]
};

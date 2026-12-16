# Portal CONTAX · NUMMEROS (Portal de repartidores)

## Para qué sirve
Página para el **celular de los repartidores de Yango**: ven sus pagos pendientes e historial, suben su
factura en PDF ("Mis facturas"), ven trámites (soporte, pólizas, devoluciones, desactivación), anuncios,
avisos, preguntas frecuentes, descargan su reporte en PDF, reciben notificaciones y usan un asistente con IA.
Reemplazó al portal viejo que vivía en Google Apps Script. **Toda la administración (anuncios, avisos, preguntas, notificaciones, chats y su archivo) se hace desde CONTROL** (repo `CONTROL-NUMMEROS`); el portal ya no tiene panel de administrador.

## Para qué empresa
CONTAX (NUMMEROS by CONTAX), para los repartidores que cobra **MILTHAGOR S.R.L.** (razón social/NIT en `config.js`).

## Cómo está armado (archivos principales)
- `index.html` — página y diseño. `app.js` — lógica principal (login, inicio, pagos, trámites…).
- `facturas.js` (Mis facturas), `reporte.js` (PDF), `chat.js` (asistente), `notificaciones.js` + `firebase-messaging-sw.js` (avisos al celular).
- `config.js` — `mantenimiento` (true = pantalla «Portal EN MANTENIMIENTO»; el equipo prueba con `?probar=1`), versión, Firebase, WhatsApp, URL del asistente, secciones ocultas, reglas de pago y `fuentePagos` (`'sheets'` = pagos desde el robot de Google Sheets, como hoy; `'control'` = pagos desde la colección `semanas` que llena CONTROL, con estados Pendiente / Enviado a pagar / Pagado / No habilitado). Se cambia junto con `fuentePagos` de CONTROL.
- `firestore.rules` — reglas del proyecto `portal-nummeros`.
- `sync/` — robot Node.js que copia Google Sheets → Firebase (`config.mjs` = hojas, columnas, trámites; `probar.mjs` = prueba sin internet).
- `asistente/` — Cloudflare Worker (DeepSeek) del asistente con IA.
- `.github/workflows/sincronizar.yml` y `asistente.yml` — tareas automáticas de GitHub Actions.
- `apps-script-migracion/` — código para dejar el link viejo de Apps Script mostrando "nos mudamos".
- `anuncios/` — imágenes de anuncios (las sube el robot solo). `marca/` — logos, fuentes, fotos.

## Dónde se guardan los datos
- **Google Sheets** (fuente): archivo principal con BDYANGO, PPendientes, HistPagosMTG, Habilitados, ASEGURADOS, Anuncios, Avisos, FAQ; y archivos aparte de trámites. IDs en `sync/config.mjs`.
- **Firebase `portal-nummeros`**: Authentication (una cuenta por repartidor, creada por el robot) y Firestore: `repartidores` (+ `lecturas`), `publico`, `facturas`, `facturasPdf`, `imagenes`, `chats`, `notificaciones`, `colaNotif`, `privado`, `archivo`.
- El repartidor entra con su **celular** (BDYANGO col. D) y su **ID de Yango** (col. B).

## Cómo se publica
- GitHub Pages, rama `main` (raíz), dominio `portalnummeros.contaxbolivia.com` (archivo `CNAME`; DNS en Squarespace).
- **Sincronización:** `sincronizar.yml` corre en GitHub Actions cada 15 min (se relanza sola; respaldo cada 3 h). Usa los secretos de GitHub `FIREBASE_SERVICE_ACCOUNT` y `ADMIN_CLAVE`. GitHub pausa estas tareas si el repo pasa 60 días sin cambios.
- **Asistente:** `asistente.yml` lo publica en Cloudflare al cambiar `asistente/`. Secretos: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `DEEPSEEK_API_KEY`.
- **Reglas:** el robot de sincronización intenta publicar `firestore.rules` al cambiar; si no, se pegan a mano en la consola de Firebase (`portal-nummeros`).
- **Apps Script viejo:** se pega a mano `apps-script-migracion/` y se crea una nueva versión de la implementación.
- Aviso de nueva versión: `version-aviso.js` (copia del de `NUMMEROS_CRM`) muestra «Hay una nueva versión · Actualizar ahora» al publicar; no hay que tocar nada.
- Versiones: `version` en `config.js` (hoy 3.45) y "(v3.x)" en el mensaje del commit.

## Cuidados importantes
- **El repositorio es PÚBLICO.** El `.json` de la cuenta de servicio y las claves van **solo** en GitHub → Settings → Secrets, nunca en archivos.
- `dominioUsuarios` en `config.js` y `DOMINIO_USUARIOS` en `sync/config.mjs` deben ser iguales y no cambiarse.
- `MINIMO_REPARTIDORES` frena el robot si BDYANGO viene casi vacía: no bajarlo.
- Cambiar columnas o nombres de hojas en Google Sheets rompe la sincronización: actualizar `sync/config.mjs` a la vez.
- Las imágenes de `anuncios/` quedan públicas en GitHub.
- La forma de iniciar sesión y la cuenta de prueba tienen riesgos: ver aviso de seguridad.
- Este proyecto Firebase también lo usa CONTROL; las cuentas del equipo las crea el puente del Panel (`NUMMEROS_CRM`).
- La cuenta de administrador vieja (`admin@portalnummeros.app`, la crea el robot con `ADMIN_CLAVE`) ya no entra al portal: se cierra su sesión sin ningún mensaje (los repartidores no deben ver nada de la administración). El usuario de prueba `1234` sigue funcionando como repartidor de prueba.
- **«Mis facturas» (desde v3.24): PDF, foto o captura.** Las imágenes se achican a JPEG en el navegador y la IA marca `legible`/`ilegibles`: si algún dato no se lee, no se sube. Se prueba primero Flash-Lite sin «pensar» (15 s por modelo antes de pasar al siguiente). CONTROL muestra la imagen en vez del PDF.
- **Mis documentos (v3.24):** declaraciones mensuales desde `declaracionesDesde` (2026-10, los meses anteriores no se piden); EEFF de `gestionEEFF` (2026) solo se avisan hasta `eeffDesde` (2027-01-01).
- (Antes de v3.24: solo se subía el PDF.) El asistente (`asistente/`, ruta `/factura`) lo lee con **Gemini** (secreto de GitHub `GEMINI_API_KEY`, la misma clave del Panel) y el portal revisa: factura válida, a nombre de MILTHAGOR (NIT 550276028), emitida con el NIT y la razón social registrados, N.º no repetido, fecha válida y **una factura por cada pago**: cada pago pendiente tiene su botón «Adjuntar factura» y el importe debe ser exactamente el de ese pago (no se aceptan facturas por varias semanas). Si algo falla, no se sube y se explica el motivo.
- **Pagadas con factura pendiente de emisión (v3.22):** las semanas del historial cuya factura dice «Pago Retenido» aparecen en «Mis facturas» con «Pago: Pagado» y «Factura: Pendiente de emisión», y se adjunta su factura igual que un pago pendiente. CONTROL las ve en su Lista de facturación como «Pagados con retención».
- **Telegram (v3.23):** bot de CONTAX (`config.js → telegramBot`, secreto de GitHub `TELEGRAM_BOT_TOKEN`). El robot (`telegram()` en `sync/sincronizar.mjs`) lee quién abrió el bot (`getUpdates`, offset en `privado/telegram`) y guarda su chat en `telegramChats/{usuario de Telegram}`; manda los avisos de `colaNotif` con `canal: 'telegram'` (`mensajes` JSON [{u, t}], los deja CONTROL → DBYango → «Avisar semana»). Telegram no deja que un bot escriba primero: solo llega a quien abrió el bot.
- **NIT una sola vez:** al entrar se pide NIT y razón social (colección `perfiles`). Después solo el equipo lo cambia desde CONTROL.
- **Sin `GEMINI_API_KEY` no se pueden subir facturas**: no publicar cambios del lector sin la clave cargada.
- **Mis documentos** (`documentos.js`): NIT, Matrícula de Comercio (con vigencia; `config.js → documentos.matriculaHasta`), ROE, RCV/F-200/F-400 de los últimos meses y estados financieros (`documentos.gestionEEFF`). Colecciones `documentos` (estado) y `documentosArchivo` (archivo, máx. 700 KB). Se revisan en CONTROL → Documentos.
- **Pagos desde CONTROL (desde 31/10/2026):** `fuentePagos: 'control'`. Pendientes y semanas nuevas en `semanas`; el historial anterior (HistPagosMTG migrado) en `historialRider/{uid}` (`filas` JSON: semana, rango, importe, fecha de pago, N.º factura). No se repiten semanas que ya estén pagadas en `semanas`.
- **NIT cargado por CONTAX (v3.25):** CONTROL puede crear el perfil con el NIT de las facturas anteriores (`perfiles.origen = 'historial'`); así el portal no lo pide. En esos perfiles no se exige que la razón social de la factura coincida (el NIT sí).
- **Motivo de CONTAX (v3.26):** colección `emisionContax` (la escribe el Panel → Facturación, `{id}_{semana}`). Si `estado: 'noSePudo'`, en «Mis facturas» ese pago dice «CONTAX no pudo emitirla» con el motivo, una ayuda (`AYUDA_MOTIVO`) y el comentario, y arriba sale un aviso. Reglas: el repartidor lee solo los suyos; escribe `puedeEditar`.

- **3.31:** el lector (`asistente/`, `/factura`) también devuelve `horaEmision` (HH:MM, 24 h) y la factura la guarda. CONTROL 2.4.43 la usa: si se emitió antes del corte, no queda «Después del corte» aunque se suba tarde.
- **3.32 (urgente):** la 3.31 rompió la carga de facturas: `firestore.rules` (`facturas` create, `hasOnly`) no permite `horaEmision` y rechazaba todas. Se dejó de enviar `horaEmision` hasta publicar las reglas con ese campo; CONTROL acepta por la fecha si falta la hora. **Antes de agregar un campo a un documento que crea el repartidor, revisar la lista `hasOnly` de las reglas.**
- **3.33:** reglas publicadas el 12/11/2026 con `horaEmision` (string ≤ 8) en `facturas` (copia previa en `respaldos/`); el portal vuelve a guardar la hora de emisión.
- **3.34 (sin descuentos):** el lector (`/factura`) también devuelve `subtotal`, `descuento` (líneas + pie) y `giftCard`. «Mis facturas» rechaza la factura si tiene descuento o gift card, o si el subtotal no es igual al pago: «Tu factura tiene un descuento… Anúlala y emítela de nuevo por Bs X sin descuento». Motivo: el RCV de Impuestos registra el «Importe Total Compra» (antes del descuento) y CONTROL nunca podría verificarla. Estos campos **no** se guardan en `facturas` (las reglas no cambiaron). Si el lector no trae el subtotal (0), no se exige.
- **3.35:** al subir la factura dice «Revisando tu factura…» (antes «Leyendo»); si se corta internet, el mensaje sale en español. El repartidor nunca ve «IA», «Gemini» ni que el servicio esté saturado: cualquier falla del lector dice «No pudimos revisar tu factura… Intenta de nuevo en unos minutos».
- **3.36 · Excepciones y pagos sin factura (igual que CONTROL):** «Mis facturas» deja adjuntar la factura también en «Enviado a pagar» (pagos habilitados por excepción) y muestra «Pendiente de emisión» en todo pago pagado sin factura: N.º vacío, «Pago Retenido» o «Falta factura» (`d.porEmitir`, app.js). Las semanas pagadas de `semanas` toman el N.º de factura de `historialRider` cuando la misma semana está en los dos. Se quitan las que ya tienen factura en `facturas` (subida, CONTAX o verificada en Impuestos).
- **3.37:** La Paz · plazo NIT: en Inicio y Pagos pendientes, a los de La Paz (ciudad LPZ en `semanas`) se les muestra la cuenta regresiva de `plazoNitLaPaz` (30) días desde su primer pago; vencido = aviso de pagos retenidos y de regularizar los pagados sin factura. No aparece si ya tienen NIT y nada sin facturar. La regla real (excepción automática) está en CONTROL v108.
- **3.38:** el contador del plazo NIT no aparece si ya emitió alguna factura (tiene NIT), igual que CONTROL v109.
- **3.39 · Asistente → WhatsApp:** si el asistente no puede resolver algo, termina su respuesta con la marca `[WHATSAPP]` (instrucción en `contexto()` de `chat.js`, así no hay que republicar el Worker). El portal quita la marca y muestra «💬 Hablar con una persona por WhatsApp» (`whatsappGeneral`, con nombre, ID y la pregunta ya escritos). También aparece si el asistente falla o se llega al máximo de preguntas. Igual que el Panel (NUMMEROS_CRM v175). En `chats` la respuesta se guarda con la marca, para que CONTROL vea cuáles pasaron a una persona.
- **3.41 · Estética como el Panel (NUMMEROS_CRM v183–v190), 15/12/2026:** bloque CSS «v3.41» al final del `<style>` de `index.html`. Botones píldora (secundario verde claro), interruptor claro/oscuro en la barra de arriba (`.tema-sw`, `role="switch"`), listas desplegables con flecha propia, Reporte con pestañas segmentadas (`.segmento`), menú lateral con el ícono en una perilla, tablas con títulos oscuros (#163832) y recuadros (`.nm-kpi`) con línea de color arriba. `aviso(msg, tipo)` ahora muestra avisos en la esquina (`#nmAvisos`: ✓ verde, ! rojo si empieza con «No se…», «Error»…; barrita de tiempo, ✕; en el celular van arriba del botón Asistente). `vacio()` muestra un clásico de `marca/clasicos/` en un círculo y `esqueleto(n)` (en `window.NM`) reemplaza «Cargando tus facturas/documentos…». No cambió cómo funciona nada.
- **3.42 · Menú oscuro y vista en 3 pantallas (15/12/2026):** la barra de menú lateral y la de abajo del celular son verde oscuro (#0B2B26) con la sección elegida en verde claro (bloque CSS «v3.42»; el logo del pie del menú es siempre la versión clara). `vista.html` (no está enlazada en ningún lado, `noindex`): muestra el Portal en celular (390×844), tablet (820×1180) y compu (1440×900) a la vez, con «Datos de ejemplo» (`?demo`) o «Mis datos reales» (misma sesión porque es el mismo sitio). Para otro sistema basta copiarla y cambiar `index.html` en `url()`.
- **3.43 · Celular reordenado (16/12/2026; la compu no cambió):** bloque CSS «v3.43», clases `.solo-movil` / `.solo-pc`.
  - Barra de arriba: nombre completo e ID debajo del logo (`.hdr-id-movil`; se quitó la franja de abajo `.id-movil`), campana a Notificaciones con punto rojo si los avisos no están activos (`campanaHdr`), y Salir solo con el ícono.
  - Inicio (`.pg-inicio`): solo la foto con «Hola, Nombre Completo» (`nombreCompleto`) en media pantalla y, abajo, la publicidad en la otra mitad (el anuncio de 1200×500 entero, con la misma imagen desenfocada de fondo). Se ocultan los avisos, los recuadros, la tarjeta «Entérate al instante», póliza y trámites.
  - Pestaña nueva **Guía** (`PAGINAS.guia`, entre Inicio y Pendientes en la barra de abajo) con la etiqueta «Nuevo» hasta que se abre una vez (`localStorage` `nm_visto_guia`). Tiene «Datos para facturar» y «Cuándo se paga» (`bloquesGuia`).
  - Pendientes: arriba los recuadros Por cobrar, Último pago y Total cobrado (`recuadrosCobro`) y un acceso a la Guía; en la compu sigue mostrando los bloques de la Guía.
  - «Más» en mosaico (Nuestro contacto destacado, Historial, Reporte, Mis documentos, Preguntas, Instalar…), sin modo oscuro, salir ni notificaciones (ya están arriba).
  - Botón del asistente: círculo de marca con aro, solo el ícono.
- **3.44 · Celular (16/12/2026):**
  - Segunda barra de menú arriba (`#subnav`, dentro del `.hdr`, verde oscuro y deslizable; lista `SUBNAV`): Historial, Reporte, Mis documentos, Nuestro contacto, Preguntas, Instalar (y Servicios/Tutoriales si están visibles). «Más» sigue abajo.
  - La etiqueta «Nuevo» de Guía se ve siempre. La campana (`data-accion="campana"`) abre Notificaciones y, si ya está ahí, vuelve al Inicio.
  - Pendientes: los recuadros vuelven a tener las cifras animadas (`DESPUES.pendientes` → `animarCifras`), botón «Subir factura» y un detalle nuevo (`.pend-lista`): semana en un recuadro, período e importe, sin el chip «Pendiente» (solo sale si es otro estado, como «Factura recibida» o «Falta factura») y sin «Adjuntar factura» en cada fila; total en una franja oscura. La tabla de antes sigue en la compu.
  - Botones de copiar (Guía y Facturas) solo con el ícono. Mis facturas ya no muestra «Datos para facturar» en el celular (están en la Guía).
- **3.45 (16/12/2026):** en el celular se quitó «Más» de la barra de abajo (quedan Inicio, Guía, Pendientes, Facturas, Trámites; lo demás está en la barra de arriba `SUBNAV`, ya sin Preguntas). La **Guía** incluye las preguntas frecuentes con su buscador (`faqHTML(true)`, `DESPUES.guia`); la página Preguntas sigue existiendo para la compu. **Contacto:** se quitó el recuadro «Facturas» y se agregó «Telegram · Asistente de CONTAX» (`config.js → telegramChatbot`, usuario del bot sin @; vacío = botón «Muy pronto», abre `t.me/<bot>?start=portal`). **Reporte:** el gráfico (`configGrafico`) tiene degradado de marca, barras que crecen una tras otra y, al tocarlo, se abre en pantalla completa (`graficoGrande`, `.graf-full`, Esc o ✕ para cerrar).

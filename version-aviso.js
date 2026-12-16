/* Aviso de nueva versión (NUMMEROS)
   Cada 3 minutos (y al volver a la pestaña) revisa si la página o sus archivos .js/.css cambiaron en el servidor.
   Si cambiaron, muestra un aviso para actualizar. No hay que tocar nada al publicar: se detecta solo.
   Uso: <script src="version-aviso.js" defer></script>  (el mismo archivo sirve en cualquier sistema) */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") { if (/[?&]verAviso/.test(location.search)) window.addEventListener("load", function () { setTimeout(function () { window.__nmVerAviso && window.__nmVerAviso(); }, 500); }); else return; }
  var CADA = 3 * 60 * 1000, base = null, avisado = false;

  function archivos() {
    var l = [location.pathname];
    document.querySelectorAll("script[src],link[rel=stylesheet][href]").forEach(function (e) {
      try { var u = new URL(e.getAttribute("src") || e.getAttribute("href"), location.href); if (u.origin === location.origin) l.push(u.pathname); } catch (x) {}
    });
    return l.filter(function (v, i) { return l.indexOf(v) === i; });
  }
  function huella(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return t.length + ":" + h; }
  function leer() {
    return Promise.all(archivos().map(function (p) {
      return fetch(p + "?_v=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return null; });
    })).then(function (t) { return t.some(function (x) { return x === null; }) ? null : huella(t.join("\u0001")); });
  }
  /* Portal (v3.46): ventana grande con la imagen «Portal de repartidores» (og/portada.jpg). Sin emojis. */
  function mostrar() {
    if (avisado) return; avisado = true;
    var f = document.createElement("div");
    f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-label", "Nueva versión del portal");
    f.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(5,31,32,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:nmVerFondo .25s ease";
    f.innerHTML = '<style>@keyframes nmVerFondo{from{opacity:0}}@keyframes nmVerCaja{from{opacity:0;transform:translateY(18px) scale(.96)}}' +
      '.nmver-b1:hover{filter:brightness(1.06);transform:translateY(-1px)}.nmver-b2:hover{background:rgba(218,241,222,.12)}</style>' +
      '<div style="width:min(460px,100%);max-height:calc(100dvh - 36px);overflow:auto;border-radius:22px;background:#0B2B26;color:#DAF1DE;box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);animation:nmVerCaja .35s cubic-bezier(.2,.8,.3,1);font:400 15px/1.45 Questrial,\'Century Gothic\',Arimo,sans-serif">' +
        '<div style="position:relative;aspect-ratio:1200/630;background:#051F20 url(og/portada.jpg) center/cover no-repeat">' +
          '<span style="position:absolute;left:14px;top:14px;padding:6px 12px;border-radius:999px;background:#DAF1DE;color:#0B2B26;font:700 12px Akshar,Arimo,sans-serif;letter-spacing:.12em;text-transform:uppercase;box-shadow:0 6px 16px rgba(0,0,0,.35)">Nueva versión</span></div>' +
        '<div style="padding:20px 22px 22px">' +
          '<div style="font:700 26px/1.1 Akshar,Arimo,sans-serif;color:#fff;margin-bottom:8px">Tu portal se actualizó</div>' +
          '<p style="margin:0 0 18px;color:#B9D7C2">Hay mejoras nuevas en el Portal de repartidores. Toca <b style="color:#fff">Actualizar ahora</b> para verlas; tus datos no se pierden.</p>' +
          '<button type="button" class="nmver-b1" style="display:block;width:100%;border:0;border-radius:999px;padding:14px 18px;background:linear-gradient(180deg,#FFFFFF,#DAF1DE);color:#0B2B26;font:700 17px Akshar,Arimo,sans-serif;letter-spacing:.03em;cursor:pointer;box-shadow:-6px 8px 18px rgba(0,0,0,.35),inset 0 1px 0 #fff;transition:transform .15s,filter .15s">Actualizar ahora</button>' +
          '<button type="button" class="nmver-b2" style="display:block;width:100%;margin-top:8px;border:0;border-radius:999px;padding:11px;background:transparent;color:#8EB69B;font:600 14px Akshar,Arimo,sans-serif;cursor:pointer">Más tarde</button>' +
        '</div></div>';
    var b = f.querySelectorAll("button");
    b[0].onclick = function () { location.reload(); };
    b[1].onclick = function () { f.remove(); avisado = false; };   // vuelve a avisar en la próxima revisión
    document.body.appendChild(f);
  }
  function revisar() {
    if (avisado || document.hidden) return;
    leer().then(function (h) {
      if (!h) return;
      if (base === null) { base = h; return; }
      if (h !== base) mostrar();
    });
  }
  window.__nmVerAviso = mostrar;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
  setTimeout(revisar, 5000);
  setInterval(revisar, CADA);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) revisar(); });
})();
